
const path = require("path");
const fs = require("fs");

const { Automizer, modify } = require("pptx-automizer");

async function generateTest() {
  const fileName = "iare_templet[1] 2.pptx";

  const outputDir = path.join(__dirname, "output");

  fs.mkdirSync(outputDir, { recursive: true });

  const automizer = new Automizer({
    templateDir: path.join(__dirname, "templates"),
    outputDir,
    removeExistingSlides: true,
  });

  const pres = automizer
    .loadRoot(fileName)
    .load(fileName, "iare");

  // Slide 1: Title slide
  pres.addSlide("iare", 1, (slide) => {
    slide.modifyElement("Title 3", [
      modify.setText("Mechanical Engineering"),
    ]);

    slide.modifyElement("Text Placeholder 4", [
      modify.setText("Introduction to Engineering"),
    ]);

    slide.modifyElement("Text Placeholder 5", [
      modify.setText(
        "Presenter's Name: Test Student\nPresenter's ID: TEST001\nDepartment: Mechanical Engineering\nPresentation Date: 15 December 2026"
      ),
    ]);
  });

  // Slide 3: Content slide
  pres.addSlide("iare", 3, (slide) => {
    slide.modifyElement("Title 1", [
      modify.setText("Introduction"),
    ]);

    slide.modifyElement("Content Placeholder 2", [
      modify.setText(
        "Engineering applies scientific principles to solve practical problems.\nMechanical engineering focuses on machines, energy and motion.\nIt plays an important role in modern industries."
      ),
    ]);
  });

  // Slide 20: Thank You slide
  pres.addSlide("iare", 20, (slide) => {
    slide.modifyElement("Title 1", [
      modify.setText("Thank You"),
    ]);
  });

  const result = await pres.write("campusslides-test.pptx");

  console.log("Test presentation generated!");
  console.log(result);
}

generateTest().catch((error) => {
  console.error("Error generating presentation:", error);
});
