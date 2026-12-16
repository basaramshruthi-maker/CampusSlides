
const { GoogleGenAI, Type } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

async function generateContent(presentation) {
  const total = Number(presentation.slideCount);

  if (!Number.isInteger(total) || total < 13 || total > 30) {
    throw new Error("Slide count must be between 13 and 30.");
  }

  const contentCount = total - 2;

  const prompt = `
You are an expert college presentation creator.

Create presentation content for an undergraduate engineering student.

Course: ${presentation.courseTitle}
Topic: ${presentation.topicTitle}
Department: ${presentation.department}
Number of content slides: ${contentCount}

Instructions:
1. Use simple, clear English.
2. Make the content technically accurate and meaningful.
3. Organize the topic logically, starting with an introduction.
4. Give every slide a short, meaningful title.
5. Each slide must have 3 to 5 informative bullet points.
6. Avoid repetitive points and unnecessary introductions.
7. Include definitions, working principles, applications,
   advantages, examples or other relevant technical details
   wherever appropriate.
8. Do not create a title slide or Thank You slide.
9. Return exactly ${contentCount} content slides.
`;

  console.log("Sending request to Gemini...");
  console.log("Model: gemini-3.5-flash-lite");

  let response;

  try {
    response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            slides: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  bullets: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: ["title", "bullets"],
              },
            },
          },
          required: ["slides"],
        },
      },
    });

    console.log("Gemini response received!");

  } catch (error) {
    console.error("Gemini API request failed:", error);
    throw error;
  }

  const result = JSON.parse(response.text);

  if (
    !Array.isArray(result.slides) ||
    result.slides.length !== contentCount
  ) {
    throw new Error("Gemini returned an incorrect number of slides.");
  }

  const contentSlides = result.slides.map((slide) => {
    if (
      typeof slide.title !== "string" ||
      !Array.isArray(slide.bullets) ||
      slide.bullets.length < 3 ||
      slide.bullets.length > 5 ||
      !slide.bullets.every((bullet) => typeof bullet === "string")
    ) {
      throw new Error("Gemini returned invalid slide content.");
    }

    return {
      type: "content",
      title: slide.title,
      bullets: slide.bullets,
    };
  });

  return [
    {
      type: "title",
      title: presentation.topicTitle,
      bullets: [
        `Course: ${presentation.courseTitle}`,
        `Presented by: ${presentation.studentName}`,
        `Department: ${presentation.department}`,
      ],
    },
    ...contentSlides,
    {
      type: "thankyou",
      title: "Thank You!",
      bullets: ["Questions and Discussion"],
    },
  ];
}

module.exports = generateContent;
