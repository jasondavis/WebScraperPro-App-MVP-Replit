import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || ""
});

export async function generateAISummary(content: string): Promise<string> {
  try {
    if (!content.trim()) {
      throw new Error("No content provided for summary generation");
    }

    const prompt = `Please analyze the following website content and provide a comprehensive, professional summary that covers:

1. The main purpose and function of the website
2. Key features and services offered
3. Target audience and user types
4. Overall business model or organizational focus
5. Notable design or technical aspects

Content to analyze:
${content.substring(0, 8000)}

Provide a well-structured summary in 2-3 paragraphs that would be useful for someone trying to understand what this website does and who it serves.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a professional website analyst. Provide clear, concise, and informative summaries of websites based on their content. Focus on factual information and avoid speculation."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 500,
      temperature: 0.3,
    });

    return response.choices[0].message.content || "Unable to generate summary";
  } catch (error) {
    console.error("AI summary generation failed:", error);
    throw new Error(`Failed to generate AI summary: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function generateTags(content: string): Promise<string[]> {
  try {
    if (!content.trim()) {
      return [];
    }

    const prompt = `Analyze the following website content and generate 4-8 relevant tags that describe the website's industry, purpose, technology, and target audience. 

Content to analyze:
${content.substring(0, 6000)}

Return your response as a JSON object with a "tags" array containing short, descriptive tags (1-3 words each) that would be useful for categorizing this website. Focus on:
- Industry/sector
- Website type/purpose  
- Technology stack (if evident)
- Target audience
- Key features or services

Example format: {"tags": ["e-commerce", "retail", "fashion", "mobile-app", "b2c"]}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a professional content analyst. Generate relevant, concise tags for websites based on their content. Respond only with valid JSON in the specified format."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 200,
      temperature: 0.2,
    });

    const result = JSON.parse(response.choices[0].message.content || '{"tags": []}');
    
    // Validate and clean the tags
    if (Array.isArray(result.tags)) {
      return result.tags
        .filter((tag: any) => typeof tag === 'string' && tag.trim().length > 0)
        .map((tag: string) => tag.toLowerCase().trim().replace(/[^a-z0-9-\s]/g, ''))
        .slice(0, 8); // Limit to 8 tags maximum
    }
    
    return [];
  } catch (error) {
    console.error("Tag generation failed:", error);
    return []; // Return empty array on failure instead of throwing
  }
}

export async function analyzeWebsiteContent(content: string): Promise<{
  summary: string;
  tags: string[];
  topics: Array<{ name: string; confidence: number }>;
}> {
  try {
    if (!content.trim()) {
      throw new Error("No content provided for analysis");
    }

    const prompt = `Analyze the following website content and provide a comprehensive analysis including:

1. A professional summary (2-3 paragraphs)
2. Relevant tags for categorization
3. Key topics with confidence scores (0-100)

Content to analyze:
${content.substring(0, 8000)}

Respond with a JSON object in this exact format:
{
  "summary": "Professional summary text here...",
  "tags": ["tag1", "tag2", "tag3"],
  "topics": [
    {"name": "Topic Name", "confidence": 85},
    {"name": "Another Topic", "confidence": 72}
  ]
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a professional website content analyst. Provide detailed analysis in the exact JSON format requested. Ensure all confidence scores are realistic numbers between 0-100."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 800,
      temperature: 0.3,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      summary: result.summary || "Analysis unavailable",
      tags: Array.isArray(result.tags) ? result.tags.slice(0, 8) : [],
      topics: Array.isArray(result.topics) ? result.topics.slice(0, 6) : []
    };
  } catch (error) {
    console.error("Content analysis failed:", error);
    throw new Error(`Failed to analyze content: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
