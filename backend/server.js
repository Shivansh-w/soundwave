require("dotenv").config();
const connectDB = require("./src/db/db");
const app = require("./src/app");

connectDB();

app.listen(process.env.PORT || 3000, () => {
  console.log("Server is running.");
});
