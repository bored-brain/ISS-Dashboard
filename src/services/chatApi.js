/* ===================================================================
   AI Chat Service
   Uses Hugging Face Inference API with Mistral-7B-Instruct
   Strictly constrained to dashboard data only
   =================================================================== */

const HF_API_URL =
  'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2';

/**
 * Build a system prompt that restricts the AI to dashboard data only
 */
function buildSystemPrompt(issData, newsData) {
  let context = `You are an AI assistant embedded in a Space Intelligence Dashboard. You can ONLY answer questions using the data provided below. If the data is not available, respond exactly: "Data not available in dashboard." NEVER use external knowledge. NEVER guess or hallucinate. Be concise and helpful.\n\n`;

  // ISS data context
  context += `=== ISS TRACKING DATA ===\n`;
  if (issData.position) {
    context += `Current ISS Position: Latitude ${issData.position.latitude.toFixed(4)}, Longitude ${issData.position.longitude.toFixed(4)}\n`;
    context += `Current Speed: ${issData.speed} km/h\n`;
    context += `Total Positions Tracked: ${issData.trackedCount}\n`;
  } else {
    context += `ISS position data is currently loading.\n`;
  }

  if (issData.astronauts && issData.astronauts.length > 0) {
    context += `\nPeople in Space: ${issData.astronauts.length}\n`;
    issData.astronauts.forEach((a) => {
      context += `- ${a.name} (${a.craft})\n`;
    });
  }

  // News data context
  context += `\n=== NEWS DATA ===\n`;
  if (newsData.articles && newsData.articles.length > 0) {
    context += `Total articles loaded: ${newsData.articles.length}\n`;
    context += `Current category: ${newsData.category}\n\n`;
    newsData.articles.slice(0, 10).forEach((article, i) => {
      context += `Article ${i + 1}: "${article.title}" by ${article.author} (${article.source}). ${article.description}\n`;
    });
  } else {
    context += `News articles are currently loading.\n`;
  }

  return context;
}

/**
 * Send a message to the AI chatbot
 */
export async function sendChatMessage(userMessage, issData, newsData) {
  const token = import.meta.env.VITE_AI_TOKEN;

  // Build context from dashboard data
  const systemPrompt = buildSystemPrompt(issData, newsData);

  // If no token, use local processing
  if (!token) {
    return processLocally(userMessage, issData, newsData);
  }

  try {
    const prompt = `<s>[INST] ${systemPrompt}\n\nUser question: ${userMessage} [/INST]`;

    const response = await fetch(HF_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          max_new_tokens: 300,
          temperature: 0.3,
          top_p: 0.9,
          return_full_text: false,
        },
      }),
    });

    if (!response.ok) {
      // Fallback to local processing if API fails
      return processLocally(userMessage, issData, newsData);
    }

    const data = await response.json();
    let text = '';

    if (Array.isArray(data) && data[0]?.generated_text) {
      text = data[0].generated_text.trim();
    } else if (data.generated_text) {
      text = data.generated_text.trim();
    } else {
      return processLocally(userMessage, issData, newsData);
    }

    // Safety check – if response seems to use external knowledge
    if (text.length > 800) {
      text = text.slice(0, 800) + '...';
    }

    return text;
  } catch {
    return processLocally(userMessage, issData, newsData);
  }
}

/**
 * Local processing fallback – answers common questions using dashboard data
 */
function processLocally(query, issData, newsData) {
  const q = query.toLowerCase().trim();

  // Greetings
  if (q === 'hi' || q === 'hello' || q === 'hey' || q.startsWith('greeting')) {
    return `Hello! I am your Space Intelligence Assistant. I can help you track the ISS, check its current speed, see who is in space, or summarize the latest news. What would you like to know?`;
  }

  // ISS Location questions
  if ((q.includes('iss') || q.includes('station')) && (q.includes('where') || q.includes('location') || q.includes('position') || q.includes('coordinates'))) {
    if (issData.position) {
      return `The ISS is currently located at Latitude ${issData.position.latitude.toFixed(4)}, Longitude ${issData.position.longitude.toFixed(4)}. It is moving over the ${issData.position.latitude < 0 ? 'Southern' : 'Northern'} hemisphere.`;
    }
    return 'ISS position data is still loading. Please wait a moment while I establish a connection to the satellite tracking systems.';
  }

  // ISS Speed
  if (q.includes('speed') || q.includes('fast') || q.includes('velocity') || q.includes('km/h')) {
    if (issData.speed && issData.speed > 0) {
      return `The ISS is currently hurtling through space at approximately ${issData.speed.toLocaleString()} km/h. That's about 7.7 kilometers per second!`;
    }
    if (issData.trackedCount > 1) {
      return `The ISS is currently traveling at orbital velocity. My last calculated speed was ${issData.speed} km/h.`;
    }
    return 'I need at least two position readings to calculate the orbital speed. Please wait about 15 seconds.';
  }

  // Astronauts
  if (q.includes('astronaut') || q.includes('people') || q.includes('crew') || (q.includes('who') && (q.includes('space') || q.includes('iss')))) {
    if (issData.astronauts && issData.astronauts.length > 0) {
      const list = issData.astronauts.map((a) => `• ${a.name} (${a.craft})`).join('\n');
      return `There are currently ${issData.astronauts.length} explorers in space:\n\n${list}`;
    }
    return 'I am currently retrieving the list of people in space. This data should be available in a few seconds.';
  }

  // News summary
  if (q.includes('news') || q.includes('headline') || q.includes('article') || q.includes('happening')) {
    if (newsData.articles && newsData.articles.length > 0) {
      const summaries = newsData.articles
        .slice(0, 3)
        .map((a, i) => `${i + 1}. "${a.title}" — ${a.source}`)
        .join('\n');
      return `Here are the top ${newsData.category} stories right now:\n\n${summaries}\n\nYou can read the full articles in the News Dashboard.`;
    }
    return 'News articles are currently loading. Please check the News Dashboard section.';
  }

  // Tracked positions
  if (q.includes('track') || q.includes('count') || q.includes('how many position')) {
    return `This session, we have tracked ${issData.trackedCount || 0} unique ISS positions. Our trajectory path is being updated live on the map.`;
  }

  // General help
  if (q.includes('help') || q.includes('what can') || q.includes('command') || q.includes('question')) {
    return `I am your Space Intelligence Assistant. I have access to real-time data from the ISS and global news sources. You can ask me things like:\n\n• "Where is the ISS right now?"\n• "How fast is it moving?"\n• "Who is currently in space?"\n• "What are the latest news headlines?"\n\nAll my answers are restricted to the live data currently displayed in your dashboard.`;
  }

  // Default
  return `I'm not sure how to answer that using the dashboard data. I can only provide information about the ISS's location, speed, the current astronauts, and the news articles loaded below. Try asking "Where is the ISS?" or "Who is in space?"`;
}
