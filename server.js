const http = require("http");
const fs = require("fs");
const url = require("url");

const filePath = "./users.json";

// Helper function
function readUsers() {
  const data = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(data);
}

function writeUsers(users) {
  fs.writeFileSync(filePath, JSON.stringify(users, null, 2));
}

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const method = req.method;

  // =========================
  // 1. ADD USER (POST /user)
  // =========================
  if (method === "POST" && parsedUrl.pathname === "/user") {
    let body = "";

    req.on("data", chunk => {
      body += chunk;
    });

    req.on("end", () => {
      const newUser = JSON.parse(body);
      const users = readUsers();

      // check email exists
      const exists = users.find(u => u.email === newUser.email);
      if (exists) {
        res.end("Email already exists");
        return;
      }

      newUser.id = Date.now().toString();
      users.push(newUser);

      writeUsers(users);
      res.end("User added successfully");
    });
  }

  // =========================
  // 2. GET ALL USERS
  // =========================
  else if (method === "GET" && parsedUrl.pathname === "/user") {
    const users = readUsers();
    res.end(JSON.stringify(users));
  }

  // =========================
  // 3. GET USER BY ID
  // =========================
  else if (method === "GET" && parsedUrl.pathname.startsWith("/user/")) {
    const id = parsedUrl.pathname.split("/")[2];
    const users = readUsers();

    const user = users.find(u => u.id === id);
    res.end(JSON.stringify(user || "User not found"));
  }

  // =========================
  // 4. UPDATE USER (PATCH)
  // =========================
  else if (method === "PATCH" && parsedUrl.pathname.startsWith("/user/")) {
    const id = parsedUrl.pathname.split("/")[2];
    let body = "";

    req.on("data", chunk => {
      body += chunk;
    });

    req.on("end", () => {
      const updatedData = JSON.parse(body);
      const users = readUsers();

      const index = users.findIndex(u => u.id === id);

      if (index === -1) {
        res.end("User not found");
        return;
      }

      users[index] = { ...users[index], ...updatedData };

      writeUsers(users);
      res.end("User updated successfully");
    });
  }

  // =========================
  // 5. DELETE USER
  // =========================
  else if (method === "DELETE" && parsedUrl.pathname.startsWith("/user/")) {
    const id = parsedUrl.pathname.split("/")[2];
    const users = readUsers();

    const newUsers = users.filter(u => u.id !== id);

    if (users.length === newUsers.length) {
      res.end("User not found");
      return;
    }

    writeUsers(newUsers);
    res.end("User deleted successfully");
  }

  else {
    res.end("Route not found");
  }
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});