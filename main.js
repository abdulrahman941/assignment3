//1)
const fs = require("fs");

const stream = fs.createReadStream("./big.txt", { encoding: "utf-8" });

stream.on("data", (chunk) => {
  console.log("Chunk:", chunk);
});

stream.on("end", () => {
  console.log("Finished reading file");
});
//2)
const readStream = fs.createReadStream("./source.txt");
const writeStream = fs.createWriteStream("./dest.txt");

readStream.pipe(writeStream);

writeStream.on("finish", () => {
  console.log("File copied using streams");
});
//3)
const zlib = require("zlib");
const { pipeline } = require("stream");

pipeline(
  fs.createReadStream("./data.txt"),
  zlib.createGzip(),
  fs.createWriteStream("./data.txt.gz"),
  (err) => {
    if (err) console.error("Error:", err);
    else console.log("File compressed successfully");
  }
);
//3)
