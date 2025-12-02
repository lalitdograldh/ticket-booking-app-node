const express = require("express");

const bodyParser = require("body-parser");
const app = express();

const allController = require("./controller/allController");

app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use("/", allController);
app.listen(process.env.PORT, () => {
  console.log(
     "Project URL: http://" + process.env.PROJECT_URL + ":" + process.env.PORT
  );
});