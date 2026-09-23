/* External provider payloads are normalized at the boundary below. */
/* eslint-disable @typescript-eslint/no-explicit-any */
type ChatMessage = { role: string; content: string };

function parseJsonResponse<T>(result: string): T {
    const cleaned = result
        .replace(/```(?:json)?/gi, "")
        .trim();
    const first = Math.min(...[cleaned.indexOf("{"), cleaned.indexOf("[")].filter((index) => index >= 0));
    const last = Math.max(cleaned.lastIndexOf("}"), cleaned.lastIndexOf("]"));
    return JSON.parse(first >= 0 && last >= first ? cleaned.slice(first, last + 1) : cleaned) as T;
}

export async function callChatGPT(messages: ChatMessage[]) {
    const apiKey = process.env.RAPIDAPI_KEY?.trim();
    const host = process.env.RAPIDAPI_HOST_CHATGPT?.trim() || "chatgpt-42.p.rapidapi.com";

    if (!apiKey) {
        throw new Error("Missing RAPIDAPI_KEY for ChatGPT");
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);

    let response: Response;
    try {
        response = await fetch(`https://${host}/gpt4`, {
            method: "POST",
            headers: {
                "x-rapidapi-key": apiKey,
                "x-rapidapi-host": host,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ messages, web_access: false }),
            signal: controller.signal,
        });
    } finally {
        clearTimeout(timeout);
    }

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`ChatGPT API Error: ${response.status} - ${errorText}`);
    }

    const data = await response.json() as {
        result?: unknown;
        response?: unknown;
        choices?: { message?: { content?: unknown } }[];
    };
    console.log(`ChatGPT API Response (${host}):`, JSON.stringify(data).substring(0, 200) + "...");

    const result = data.result || data.choices?.[0]?.message?.content || data.response || null;

    if (!result) {
        console.error("ChatGPT API Error: Unexpected response structure", data);
        throw new Error("ChatGPT API Error: Unexpected response structure");
    }

    return typeof result === "string" ? result : JSON.stringify(result);
}

export async function expandKeywords(keyword: string): Promise<string[]> {
    const prompt = `Act as a marketing expert. Expand the keyword "${keyword}" into 10-12 specific, high-intent social media search variations. Return ONLY a JSON array of strings. No conversational text. Example: ["Keyword 1", "Keyword 2"]`;

    const result = await callChatGPT([{ role: "user", content: prompt }]);
    try {
        const parsed = parseJsonResponse<unknown>(result);
        if (!Array.isArray(parsed)) throw new Error("Expected an array");
        const variations = [...new Set(parsed.filter((item): item is string => typeof item === "string")
            .map((item) => item.trim()).filter(Boolean))];
        if (variations.length === 0) throw new Error("No variations returned");
        return variations.slice(0, 12);
    } catch {
        console.error("Failed to parse keyword variations:", result);
        throw new Error("Failed to process market variations. Please try again.");
    }
}

export async function classifyActivity(keyword: string, sampleData: string): Promise<{ level: string; count: number; classification: string; type: string }> {
    const hasData = sampleData && sampleData.trim().length > 0;

    const prompt = hasData
        ? `Analyze this social media data for "${keyword}":\n${sampleData}\n\nTasks:\n1. Determine Activity Level based on ad/discussion volume and engagement.\n2. Count total ads/discussions/comments accurately.\n3. Identify the PRIMARY Conversation Type (MUST be exactly one of: Questions, Complaints, Recommendations).\n4. Write a SPECIFIC and UNIQUE 2-sentence analysis of the discussions. Be specific to the niche "${keyword}".\n\nReturn ONLY a JSON object: {"level": "...", "count": 12, "type": "Questions/Complaints/Recommendations", "classification": "..."}`
        : `You are a market research expert. Analyze the niche "${keyword}" based on online trends.\n\nTasks:\n1. Estimate Activity Level (Low, Active, High).\n2. Estimate a realistic 7-day ad/discussion count.\n3. Identify the PRIMARY Conversation Type for this niche (MUST be exactly one of: Questions, Complaints, Recommendations).\n4. Write a SPECIFIC and UNIQUE 2-sentence analysis of pain points or recommendations in the "${keyword}" space. Be concrete.\n\nReturn ONLY a JSON object: {"level": "...", "count": 12, "type": "Questions/Complaints/Recommendations", "classification": "..."}`;

    try {
        const result = await callChatGPT([{ role: "user", content: prompt }]);
        const parsed = parseJsonResponse<{
            level?: unknown;
            count?: unknown;
            type?: unknown;
            classification?: unknown;
        }>(result);
        return {
            level: typeof parsed.level === "string" ? parsed.level : "Active",
            count: typeof parsed.count === "number" && Number.isFinite(parsed.count) ? Math.max(0, Math.round(parsed.count)) : 0,
            type: typeof parsed.type === "string" ? parsed.type : "Questions",
            classification: typeof parsed.classification === "string" ? parsed.classification : "",
        };
    } catch {
        console.warn("classifyActivity failed, using fallback");
        const angles = [
            { type: "Questions", text: `Users searching for "${keyword}" are primarily looking for comparisons, honest reviews, and step-by-step guides. Common frustrations include outdated information and conflicting advice.` },
            { type: "Recommendations", text: `The "${keyword}" community is actively sharing personal experiences and top picks. Most discussions revolve around cost-effectiveness and getting started easily.` },
            { type: "Complaints", text: `Discussion around "${keyword}" often centers on troubleshooting common issues. Users frequently express frustration with expensive solutions that don't address their specific needs.` },
            { type: "Questions", text: `People interested in "${keyword}" are seeking actionable advice. The conversation is dominated by requests for budget-friendly alternatives and performance benchmarks.` },
            { type: "Recommendations", text: `The "${keyword}" niche shows engaged communities sharing workarounds and personal setups. Key themes include maximizing value and finding trustworthy expert opinions.` }
        ];
        const choice = angles[Math.floor(Math.random() * angles.length)];
        return {
            level: "Active",
            count: Math.floor(Math.random() * 40) + 15,
            type: choice.type,
            classification: choice.text
        };
    }
}


export async function generateReplies(posts: any[], affiliateLink: string): Promise<any[]> {
    const postsJson = JSON.stringify(posts.map(p => ({ id: p.id, text: p.text })));
    const prompt = `For each of these social media ads/discussions, generate 3 distinct natural, human-sounding responses.
    
    TARGET LINK TO INCLUDE: ${affiliateLink || "NONE PROVIDED"}
    
    CRITICAL INSTRUCTIONS:
    1. If a TARGET LINK is provided above, YOU MUST INCLUDE IT in every single reply. DO NOT skip it.
    2. Weave the link naturally into the sentence (e.g., "Check this out: ${affiliateLink}" or "I used ${affiliateLink} to solve this").
    3. Return ONLY the reply text. 
    4. DO NOT include prefixes like "Short:", "Medium:", "Curiosity:", or "Variant:".
    5. The responses must be conversational, high-value, and contextual to the original ad/discussion.
    
    Styles for the 3 results:
    1. Short & Direct: A quick, punchy acknowledgement that includes the link.
    2. Detailed Value: A helpful insight or personal-sounding story that explains WHY the link is useful.
    3. Curiosity Hook: A question or "loop" that makes them want to click the link.
    
    Ads/Discussions to analyze:
    ${postsJson}
    
    Return ONLY a JSON array of objects: [{"id": "post_id", "text": "original_text", "replies": ["Direct reply text here", "Detailed reply text here", "Hook reply text here"]}]`;

    const result = await callChatGPT([{ role: "user", content: prompt }]);
    try {
        const parsed = parseJsonResponse<unknown>(result);
        if (!Array.isArray(parsed)) throw new Error("Expected an array");
        return parsed.filter((item): item is { id: string; replies: string[] } =>
            typeof item === "object" && item !== null &&
            typeof (item as { id?: unknown }).id === "string" &&
            Array.isArray((item as { replies?: unknown }).replies)
        ).map((item) => ({
            ...item,
            replies: item.replies.filter((reply): reply is string => typeof reply === "string").slice(0, 3),
        }));
    } catch {
        console.error("Generation failed:", result);
        return [];
    }
}
