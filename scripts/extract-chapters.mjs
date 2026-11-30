import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";

const require = createRequire(import.meta.url);
const mammoth = require("/tmp/node_modules/mammoth");

const SRC = "/cursor/stores/self/internal/theory-source";
const OUT = path.resolve("content/chapters");

const META = {
  "01": {
    id: "01",
    title: "Что такое игра, геймдизайн и MDA? - Часть 1",
    short: "Что такое игра, геймдизайн и MDA?",
  },
  "02": {
    id: "02",
    title: "Генерация идей и десятистраничник - Часть 2",
    short: "Генерация идей и десятистраничник",
  },
  "03": {
    id: "03",
    title: "Игровой цикл и кривая сложности - Часть 3",
    short: "Игровой цикл и кривая сложности",
  },
  "04": {
    id: "04",
    title: "Игровой баланс и Нарратив - Часть 4",
    short: "Игровой баланс и Нарратив",
  },
  "05": {
    id: "05",
    title: "Гейм-дизайн-документ - Часть 5",
    short: "Гейм-дизайн-документ",
  },
  "06": {
    id: "06",
    title: "Презентация/Питч проекта - Часть 6",
    short: "Презентация/Питч проекта",
  },
  "07": {
    id: "07",
    title: "Игровое Тестирование - Часть 7",
    short: "Игровое Тестирование",
  },
  "08": {
    id: "08",
    title: "Техническое задание (ТЗ) - Часть 8",
    short: "Техническое задание (ТЗ)",
  },
  "09": {
    id: "09",
    title: "Игровые метрики, аналитика (ТЗ) - Часть 9",
    short: "Игровые метрики, аналитика",
  },
};

async function extractDocx(file) {
  const result = await mammoth.convertToMarkdown({ path: file });
  return result.value.trim() + "\n";
}

async function main() {
  await fs.mkdir(OUT, { recursive: true });
  const index = [];

  for (const [id, meta] of Object.entries(META)) {
    const dir = path.join(OUT, id);
    await fs.mkdir(dir, { recursive: true });

    let markdown;
    if (id === "06") {
      markdown = await fs.readFile(path.join(SRC, "06-glava.md"), "utf8");
      const imgSrc = path.join(SRC, "06-images");
      const imgOut = path.join(dir, "images");
      await fs.mkdir(imgOut, { recursive: true });
      for (const name of await fs.readdir(imgSrc)) {
        await fs.copyFile(path.join(imgSrc, name), path.join(imgOut, name));
      }
      // rewrite relative image paths to /content/chapters/06/images/...
      markdown = markdown.replace(
        /(!\[[^\]]*\]\()(?:\.\/)?(?:06-images\/|images\/)?([^)]+)\)/g,
        `$1/api/chapter-asset/06/$2)`,
      );
    } else {
      const docx = path.join(SRC, `${id}-glava.docx`);
      markdown = await extractDocx(docx);
    }

    await fs.writeFile(path.join(dir, "content.md"), markdown, "utf8");
    const chapterMeta = { ...meta, file: "content.md" };
    await fs.writeFile(
      path.join(dir, "meta.json"),
      JSON.stringify(chapterMeta, null, 2) + "\n",
      "utf8",
    );
    index.push(chapterMeta);
    console.log(`extracted ${id}: ${markdown.length} chars`);
  }

  await fs.writeFile(
    path.join(OUT, "index.json"),
    JSON.stringify(index, null, 2) + "\n",
    "utf8",
  );
  console.log("done", index.length);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
