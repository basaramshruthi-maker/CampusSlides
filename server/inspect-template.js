
const path = require("path");
const AutomizerModule = require("pptx-automizer");
const Automizer = AutomizerModule.default || AutomizerModule;

async function inspectTemplate() {
  const fileName = "iare_templet[1] 2.pptx";

  const automizer = new Automizer({
    templateDir: path.join(__dirname, "templates"),
    outputDir: path.join(__dirname, "output"),
  });

  const pres = automizer
    .loadRoot(fileName)
    .load(fileName, "iare");

  const info = await pres.getInfo();
  const slides = info.slidesByTemplate("iare");

  for (const slideNumber of [1, 3, 20]) {
  const slide = slides.find((s) => s.number === slideNumber);

  console.log(`\nSLIDE ${slideNumber} TEXT:`);
  console.table(
    slide.elements.map((element) => ({
      name: element.name,
      text: element.getText(),
    }))
  );
}
}

inspectTemplate().catch(console.error);
