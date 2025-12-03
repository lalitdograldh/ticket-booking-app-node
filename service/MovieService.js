const pool = require("../db");

exports.addMovie = async (movieData) => {
    try {
        const { movie_name, show_time, date, availability } = movieData;

        // 1. Validate required fields
        if (!movie_name || !show_time || !date || !availability || availability <= 0) {
            return { success: false, message: "Invalid movie information. Please check your inputs." };
        }

        // 2. Validate date is in the future
        const movieDate = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Reset time for comparison

        if (movieDate < today) {
            return {
                success: false,
                message: "Ensure the movie date is in the future, as current or past dates are not allowed for scheduling."
            };
        }

        // 3. Insert movie into database
        const conn = await pool.getConnection();
        const query = `
            INSERT INTO movies (movie_name, show_time, date, availability)
            VALUES (?, ?, ?, ?)
        `;
        const [result] = await conn.query(query, [movie_name, show_time, date, availability]);
        conn.release();

        // 4. Return inserted movie details
        return {
            movie_id: result.insertId,
            movie_name,
            show_time,
            date,
            availability
        };

    } catch (error) {
        console.error("Error in addMovie:", error);
        return { success: false, message: "Internal Server Error" };
    }
};

exports.getMovie = async () => {
    try {
        const conn = await pool.getConnection();
        const [rows] = await conn.query(
            "SELECT movie_id, movie_name , show_time , date, availability FROM movies"
        );
        conn.release();
        if (rows.length === 0) {
            return { success: false, message: "Movies not found" };
        }
        return { success: true, message: "Movies found", data: rows };

    }catch(error){
        return { success: false, message: "Database error", error: error.message };
    }

};
