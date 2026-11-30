const express = require("express");
const { router } = require("./routers");
const path = require("path");
require("dotenv").config();

const port = process.env.PORT || 3000;
const app = express();


// Tells Express to automatically 
// parse incoming JSON request bodies
app.use(express.json());

/*************************
 EJS Setup Config
 ************************/
// Set EJS as the templating engine
app.set("view engine", "ejs");
// Set views directory
app.set("views", path.join(__dirname, "views"));
// Serve static files
app.use(express.static(path.join(__dirname, "public")));

/*************************
 Mount router at the root path
 ************************/
app.use("/", router);

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);

  if (res.headersSent) {
    return next(err);
  }

  res.render(
    "forecast",
    { error: "Unable to fetch the forecast right now. Please try again." },
    (renderErr, html) => {
      if (renderErr || !html) {
        return res
          .status(200)
          .type("html")
          .send("Unable to fetch the forecast right now. Please try again.");
      }

      res.status(200).send(html);
    }
  );
});

// Vercel runs the exported app as a function. Listening there as well
// leaves the function in a bad state and turns request errors into a 500.
module.exports = app;

if (!process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
}