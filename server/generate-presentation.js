
const path = require("path");
const fs = require("fs");
const { randomUUID } = require("crypto");

const { Automizer, modify } = require("pptx-automizer");

async function generatePresentation(presentation, slides) {
  const total = Number(presentation.slideCount);

  if (!Number.isInteger(total) || total < 13 || total > 30) {
    throw new Error("Slide count must be between 13 and 30.");
  }

  if (!Array.isArray(slides) || slides.length !== total) {
    throw new Error("Invalid presentation slides.");
  }

  if (
    slides[0]?.type !== "title" ||
    slides[slides.length - 1]?.type !== "thankyou"
  ) {
    throw new Error("Title or Thank You slide is missing.");
  }

  const contentSlides = slides.slice(1, -1);

  if (contentSlides.some((slide) => slide.type !== "content")) {
    throw new Error("Invalid content slide.");
  }

  const outputDir = path.join(__dirname, "output");
  fs.mkdirSync(outputDir, { recursive: true });

  const fileName = `campusslides-${randomUUID()}.pptx`;

  const automizer = new Automizer({
    templateDir: path.join(__dirname, "templates"),
    outputDir,
    removeExistingSlides: true,
  });

  const templateName = "iare_templet[1] 2.pptx";

  const pres = automizer
    .loadRoot(templateName)
    .load(templateName, "iare");

  // 1. Title slide
  pres.addSlide("iare", 1, (slide) => {
    slide.modifyElement("Title 3", [
      modify.setText(presentation.courseTitle),
    ]);

    slide.modifyElement("Text Placeholder 4", [
      modify.setText(presentation.topicTitle),
    ]);

    slide.modifyElement("Text Placeholder 5", [
      modify.setText(
        `Presenter's Name: ${presentation.studentName}\n` +
        `Presenter's ID: ${presentation.studentId}\n` +
        `Department: ${presentation.department}\n` +
        `Presentation Date: ${presentation.presentationDate}`
      ),
    ]);

    slide.modifyElement("Slide Number Placeholder 6", [
      modify.setText("1"),
    ]);
  });

  
  // 2. Content slides
  contentSlides.forEach((content, index) => {
    const slideNumber = index + 2;

    const title = String(content.title || "Untitled");

    const bullets = Array.isArray(content.bullets)
      ? content.bullets.map((item) => String(item))
      : [];

    console.log(`Preparing slide ${slideNumber}:`, title);
    console.log("Bullet points:", bullets);

    pres.addSlide("iare", 3,  (slide) => {
      
      slide.modifyElement("Title 1", [
  modify.setText(title),
]);
      slide.modifyElement("Content Placeholder 2", [
  (element) => {
    const txBody = element.getElementsByTagName("p:txBody")[0];
    const doc = element.ownerDocument;

    if (!txBody) {
      throw new Error("Content placeholder has no text body.");
    }

    // Remove the existing empty paragraphs.
    const oldParagraphs = Array.from(
      txBody.getElementsByTagName("a:p")
    );

    oldParagraphs.forEach((p) => p.parentNode.removeChild(p));

    // Insert properly formatted bullet paragraphs.
    bullets.forEach((bullet) => {
      const p = doc.createElement("a:p");

      const pPr = doc.createElement("a:pPr");
      pPr.setAttribute("marL", "342900");
      pPr.setAttribute("indent", "-228600");

      const buChar = doc.createElement("a:buChar");
      buChar.setAttribute("char", "•");
      pPr.appendChild(buChar);

      const r = doc.createElement("a:r");
      const rPr = doc.createElement("a:rPr");
      rPr.setAttribute("lang", "en-IN");

      const t = doc.createElement("a:t");
      t.textContent = bullet;

      r.appendChild(rPr);
      r.appendChild(t);
      p.appendChild(pPr);
      p.appendChild(r);

      txBody.appendChild(p);
    });
  },
]);

      

      slide.modifyElement("Slide Number Placeholder 3", [
        modify.setText(String(slideNumber)),
      ]);
    });
  });


  // 3. Thank You slide
pres.addSlide("iare", 20, (slide) => {
  slide.modifyElement("Slide Number Placeholder 2", [
    modify.setText(String(total)),
  ]);
});

// 4. Generate PowerPoint
const result = await pres.write(fileName);
console.log("PPT generation summary:", result);
  return path.join(outputDir, fileName);
}

module.exports = generatePresentation;
