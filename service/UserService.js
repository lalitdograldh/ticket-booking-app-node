const pool = require("../db");

// Validation functions
const isValidName = (name) => /^[A-Za-z\s]{4,}$/.test(name); // min 4 chars, letters only
const isValidUsername = (username) => username.length >= 5;
const isValidEmail = (email) => /^\S+@\S+\.\S+$/.test(email);
const isValidPassword = (password) => /^(?=.*\d).{8,}$/.test(password); // min 8 chars + 1 digit

exports.addUsers = async (userData) => {
  const { name, username, email, date, password } = userData;

  // 1️⃣ Check for missing fields
  if (!name || !username || !email || !date || !password) {
    return { success: false, message: "User information is incomplete." };
  }

  // 2️⃣ Validate name
  if (!isValidName(name)) {
    return {
      success: false,
      message: "Name should have a minimum length of 4 characters and must not contain any digits."
    };
  }

  // 3️⃣ Validate username
  if (!isValidUsername(username)) {
    return {
      success: false,
      message: "Username must have a minimum length of 5 characters."
    };
  }

  // 4️⃣ Validate email
  if (!isValidEmail(email)) {
    return { success: false, message: "The email provided is not valid." };
  }

  // 5️⃣ Validate password
  if (!isValidPassword(password)) {
    return {
      success: false,
      message: "The password should be greater than or equal to 8 characters and must contain at least one digit."
    };
  }

  try {
    const conn = await pool.getConnection();

    // 6️⃣ Check duplicate username
    const [existingUsername] = await conn.query(
      "SELECT * FROM my_users WHERE username = ?",
      [username]
    );
    if (existingUsername.length > 0) {
      conn.release();
      return { success: false, message: "Username already taken. Please choose another username." };
    }

    // 7️⃣ Check duplicate email
    const [existingEmail] = await conn.query(
      "SELECT * FROM my_users WHERE email = ?",
      [email]
    );
    if (existingEmail.length > 0) {
      conn.release();
      return { success: false, message: "Email already used by another user." };
    }

    // 8️⃣ Insert user
    const [result] = await conn.query(
      "INSERT INTO my_users (name, username, email, date, password) VALUES (?, ?, ?, ?, ?)",
      [name, username, email, date, password]
    );

    conn.release();

    // 9️⃣ Return success
    return {
      success: true,
      user: {
        user_id: result.insertId,
        name,
        username,
        email,
        date
      }
    };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

exports.getUser = async ({username, email}) => {
  try {
    const conn = await pool.getConnection();
    const [rows] = await conn.query(
        "SELECT user_id, name, username, email, date FROM my_users WHERE LOWER(username) = LOWER(?) AND LOWER(email) = LOWER(?)",
        [username, email]
    );
    conn.release();
    //console.log(rows);

    if (rows.length === 0) {
      return { success: false, message: "Users not found" };
    }

    return { success: true, message: "Users found", data: rows[0] };
  } catch (error) {
    return { success: false, message: error.message };
  }
};
