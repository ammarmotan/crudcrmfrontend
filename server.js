const express = require('express');
const mongo = require('mongoose');
const cors = require('cors');
const multer = require('multer');

const app = express();

app.use(cors());
app.use(express.json());

mongo.connect("mongodb://127.0.0.1:27017/Management")
.then(() => console.log("Connected"))
.catch((err) => console.log("Connection Error" , err));

const users = new mongo.Schema({
    Name: String,
    Email:String,
    Role:String,
    Password:String,
    file:String
});

const user = mongo.model('Users',users,'Users');

app.post('/api/add_users', async (req,res) => {
    try{
        const {Name,Email,Role,Password} = req.body;
        const data = new user({
            Name,
            Email,
            Role,
            Password
        });
        await data.save();
        res.status(200).json({message:"Success"});
    }
    catch(e){
        console.error('error',e)
        res.status(500).json({message:"Server Error"});
    }
});

app.put('/api/edit_user/:id', async (req,res) => {
    try{
        const {Name,Email,Role,Password} = req.body;
        const editdata = await user.findByIdAndUpdate(
            req.params.id,
            {Name, Email, Role, Password},
            {new:true}
        );
        res.status(200).json({message:"User Updated Successfully"});
    }
    catch(e){
        console.error('error',e)
        res.status(500).json({message:"Server Error"});
    }
});

app.get('/api/users_data', async (req,res) =>{
    try{
        const data = await user.find();
        res.json(data);
    }
    catch (e) {
        console.error('data error: ', e);
        res.status(500).json({ error: 'server error' });
    }
})

app.delete('/api/delete_user/:id', async (req,res) =>{
    try{
        await user.findByIdAndDelete(req.params.id);
        res.status(200).json({message:"User Deleted"});
    }
    catch (e) {
        console.error('data error: ', e);
        res.status(500).json({ error: 'server error' });
    }
})

app.listen(5000, () =>{
    console.log("Running on port 5000")
})

