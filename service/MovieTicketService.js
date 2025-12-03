const pool = require("../db");

exports.bookTickets = async ({ movieId, userId, numberOfTickets }) => {
    try{
        if (!userId || !movieId || !numberOfTickets) {
            return { success: false, message: "Either of the inputs are invalid." };
        }
        if (numberOfTickets <= 0) {
            return { success: false, message: "Number of tickets must be positive." };
        }
        if (numberOfTickets > 5) {
            return {
                success: false,
                message: "Tickets failed to book. Number of tickets exceeds the maximum limit."
            };
        }
        const conn = await pool.getConnection();
        const [userRows] = await conn.query(
            "SELECT * FROM my_users WHERE user_id = ?",
            [userId]
        );
        if (userRows.length === 0) {
            conn.release();
            return { success: false, message: "User not found." };
        }
        const [movieRows] = await conn.query(
            "SELECT * FROM movies WHERE movie_id = ?",
            [movieId]
        );
        //console.log(movieRows);
        if (movieRows.length === 0) {
            conn.release();
            return { success: false, message: "Tickets failed to book. Movie not found." };
        }
        const available = movieRows[0].availability;
        //console.log("availability:",available);
        if (available < numberOfTickets) {
            conn.release();
            return { success: false, message: "Tickets failed to book. Not enough tickets available." };
        }
        await conn.query(
            "UPDATE movies SET availability = availability - ? WHERE movie_id = ?",
            [numberOfTickets, movieId]
        );
        const [insertResult] = await conn.query(
            "INSERT INTO movie_ticket (movie_id, number_of_tickets, user_id) VALUES (?, ?, ?)",
            [movieId, numberOfTickets, userId]
        );
        conn.release();
        return {
            movieTicketId: insertResult.insertId,
            userId,
            movieId,
            numberOfTickets
        };
    }catch(error){
        console.error("Booking Error:", error);
        return { success: false, message: "Tickets failed to book due to server error." };

    }
}