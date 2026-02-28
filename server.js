const express = require('express');

const http = require('http');
const socketIo = require('socket.io');


const app=express();



const server = http.createServer(app);
const io = socketIo(server);

app.use(express.static('src/public'));

const user = new Set(); //iska matlab hai ki hum ek set bana rahe hai jisme hum users ke naam store karenge, taki jab koi user connect ho to uska naam is set me add kar sake aur jab disconnect ho to uska naam is set se remove kar sake. Set ek data structure hai jo unique values store karta hai, yani ki agar koi user same naam se connect hone ki koshish karega to wo add nahi hoga kyunki set me duplicate values allowed nahi hoti. Is tarah se hum users ke naam ko manage kar sakte hai aur unke connection status ko track kar sakte hai.

io.on('connection',(socket)=>{
    console.log('New client connected');

    //handle  user whn they join the chat

    socket.on('join',(userName)=>{
        user.add(userName);
        socket.userName = userName; //iska matlab hai ki hum socket object me ek property bana rahe hai jiska naam userName hai aur usme hum userName ko store kar rahe hai, taki jab bhi hume is user ka naam chahiye ho to hum socket.userName ke through uska naam access kar sake. Socket object har client ke liye unique hota hai, yani ki jab koi client connect hota hai to uske liye ek naya socket object create hota hai, aur hum usme userName property add kar rahe hai taki hume pata chale ki kaun sa user connect hua hai. Is tarah se hum users ke naam ko manage kar sakte hai aur unke connection status ko track kar sakte hai.git
        //broadcast to all users that a new user has joined the chat
        io.emit('userJoined',userName); 

        //send the updated list to all clent -list
        io.emit('userlist',Array.from(user)); //iska matlab hai ki hum user set ko array me convert kar rahe hai taki usko client side par bhej sake. Set ek data structure hai jo unique values store karta hai, lekin jab hum usko client side par bhejna chahte hai to hume usko array me convert karna padta hai kyunki client side par arrays zyada commonly use hote hai aur unko handle karna bhi asaan hota hai. Array.from() method ka use karke hum user set ko array me convert kar rahe hai aur phir usko io.emit() ke through client side par bhej rahe hai taki clients ko updated user list mil sake.    
        
    })

    //handle user when they send a message
    socket.on('chatMessage',(message)=>{
        //broadcast the message to all users
        io.emit('chatMessage',message);
    });

    //handle user when they disconnect
    socket.on('disconnect',()=>{
        console.log('Client disconnected');

        user.forEach((userName) =>{
            
            if(userName === socket.userName)
            {
                user.delete(userName);
                //broadcast to all users that a user has left the chat
                io.emit('userLeft',userName);
                //send the updated list to all clients
                io.emit('userlist',Array.from(user));
            }

        });
    });
    
})

const PORT = process.env.PORT || 3000;
server.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`);
})