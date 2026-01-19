const express = require("express")
const app = express()
const fs = require("fs")
const path = require("path")

app.use(express.json())



app.post("/user", (req, res, next) => {

    const { name, age, email } = req.body

    fs.readFile("./users.json", "utf-8", (err, data) => {

        const users = JSON.parse(data);


        const userExists = users.find(user => user.email === email);
        if (userExists) {
            return res.status(409).json({ message: "user already exists" });
        }

        const newUser = {
            name,
            age,
            email
        }

        users.push(newUser);

        fs.writeFile("./users.json",
            JSON.stringify(users, null, 2),
            err => {
                if (err) {
                    return res.status(500).json({ message: "Failed to save user" });
                }

                res.status(201).json({
                    message: "User added successfully",
                    user: newUser
                });
            }
        );
    });
})

app.patch("/user/:id", (req, res, next) => {

    const id = Number(req.params.id);
    const { name, age, email } = req.body

    fs.readFile("./users.json", { encoding: "utf-8" }, (err, data) => {

        const users = JSON.parse(data)
        const userIndex = users.findIndex((user) => {
            return user.id === id;
        })

        if (userIndex === -1) {
            return res.status(404).json({ message: "User not found" })
        } else {
            users[userIndex] =
            {
                ...users[userIndex],
                ...(name && { name }),
                ...(age && { age }),
                ...(email && { email })
            };
        }

        fs.writeFile("./users.json", JSON.stringify(users, null, 2), (err) => {
            res.status(200).json({
                message: "User updated successfully",
                user: users[userIndex]
            });
        })

    })
})

app.delete("/user{/:id}", (req, res,next) => {
  
  const id = Number(req.params.id || req.body.id);

  if (!id) {
    return res.status(400).json({ message: "User ID is required" });
  }

  
  fs.readFile("./users.json", "utf-8", (err, data) => {

    const users = JSON.parse(data);

    const userIndex = users.findIndex(user => user.id === id);

    if (userIndex === -1) {
      return res.status(404).json({ message: "User not found" });
    }

    const deletedUser = users.splice(userIndex, 1);

    
    fs.writeFile(
      "./users.json",
      JSON.stringify(users, null, 2),
      err => {
        if (err) {
          return res.status(500).json({ message: "File write error" });
        }

        res.status(200).json({
          message: "User deleted successfully",
          deletedUser
        });
      }
    );
  });
});

app.get("/user/getByName", (req, res, next) => {
  const { name } = req.query;

  
  fs.readFile("./users.json", "utf-8", (err, data) => {
    
    const users = JSON.parse(data);

    // 3️⃣ find user by name
    const user = users.find(
      (user) => user.name.toLowerCase() === name.toLowerCase()
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    
    res.status(200).json(user);
  });
});

app.get("/user", (req, res, next) => {
  fs.readFile("./users.json", "utf-8", (err, data) => {
    
    const users = JSON.parse(data);

    res.status(200).json(users);
  });
});

app.get("/user/filter", (req, res, next) => {
  const minAge = Number(req.query.minAge);

  fs.readFile("./users.json", "utf-8", (err, data) => {
   
    const users = JSON.parse(data);

    
    const filteredUsers = users.filter(user => Number(user.age) >= minAge);

    res.status(200).json(filteredUsers);
  });
});

app.get("/user/:id", (req, res, next) => {
  const id = Number(req.params.id);

  fs.readFile("./users.json", "utf-8", (err, data) => {
   
    const users = JSON.parse(data);

    const user = users.find(user => user.id === id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);
  });
});


app.use("{/*demo}", (req, res, next) => {
    res.status(404).json({ Message: "404 Page Not Found" })
})
app.listen(3000, () => {

})