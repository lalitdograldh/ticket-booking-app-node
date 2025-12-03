const express = require("express");
const router = express.Router();
const UserService = require("../service/UserService");
const MovieService = require("../service/MovieService");
const MovieTicketService = require("../service/MovieTicketService");

// POST /addUsers endpoint
router.post("/addUsers", async (req, res) => {
  try {
    const result = await UserService.addUsers(req.body);

    if (result.success === false) {
      if (result.type === "validation") return res.status(400).json(result);
      return res.status(500).json(result);
    }

    // Return the exact expected fields
    return res.status(200).json({
      userId: result.user.userId,
      name: result.user.name,
      username: result.user.username,
      email: result.user.email,
      date: result.user.date
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/getUser", async (req, res) => {
    //console.log("getUSer :",req.body.username);
    const { username, email } = req.body;  // extract from URL query
    if (!username || !email) {
        return res.status(400).json({ success: false, message: "username and email required" });
    }
    let result = await UserService.getUser({ username, email });
    //console.log("result :",result);
    res.json(result);
});

router.post("/addMovie", async (req, res) => {
    //console.log(req.body);
    try {
        const movieData = req.body;
        const result = await MovieService.addMovie(movieData);

        if (result.success === false) {
            // Return validation or scheduling error
            return res.status(400).json(result);
        }

        // Successful addition
        return res.status(201).json(result);
    } catch (error) {
        console.error("Error in /addMovie:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
});


router.get("/getMovie", async (req, res) => {
  try{    
    let result = await MovieService.getMovie();
    if(!result.success){
      return res.status(404).json(result);
    }
    res.status(200).json(result.data);
  } catch (error){
      res.status(500).json({
          success: false,
          message: "Internal Server Error",
          error: error.message
      });
  }
});

router.post("/book/:movieId/numberOfTickets", async (req, res) => {
  const movieId = parseInt(req.params.movieId);
  const { userId, numberOfTickets } = req.body;
  const result = await MovieTicketService.bookTickets({
        movieId,
        userId,
        numberOfTickets
    });
  res.send(result);
  
});

module.exports = router;
