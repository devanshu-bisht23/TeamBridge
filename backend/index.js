const port = 4000;

const express = require("express");

const app = express();

const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const cors = require("cors");
const { type } = require("os");

app.use(express.json());
app.use(cors());

//Database connection with MongoDB
mongoose.connect("mongodb+srv://bishtshivam818_db_user:76184oOi65@cluster0.srkinsd.mongodb.net/teambridge")
.then(() => {
    console.log("✅ Connected to MongoDB Atlas"); 
  })
  .catch((error) => {
    console.log("❌ Failed to connect to MongoDB Atlas:", error);
  });

//API CREATION

app.get("/",(req,res)=>{

    res.send("Express App is Running");

})

//-------------------------------------

const storage = multer.diskStorage({
    destination: './upload/images',
    filename:(req,file,cb) =>{
        return cb(null,`${file.fieldname}_${Date.now()}${path.extname(file.originalname)}`);
    }
})

const upload = multer({storage:storage}) 



app.use('/images',express.static('upload/images'))

app.post("/upload",upload.single('student'),(req,res)=>{ // to upload any image we use this endpoint
    res.json({
        success:1,
        image_url:`http://localhost:${port}/images/${req.file.filename}` // Send back the image URL
    })
})

//-------------------------------------


//Schema for students

const Student = mongoose.model("Student", {
  no: {
    type: Number,
    required: true,
    unique: true
  },
  studentId: {
    type: Number,  
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  image: {
    type:String,
    required:true
  },
  phone: {
    type: Number,
    required: true
  },
  course: {
    type: String,
    required: true
  },
  branch: {
    type: String,
    required: true
  },
  specialization: {
    type: String,
    required: true
  },
  skills: {
    type: String,
  },
  is_available: {
    type: Boolean,
    default: true
  },
  date:{ 
    type: Date,
    default:Date.now
  }
})


app.post('/addstudent', async(req,res)=>{ // create student and upload in database

    const student = new Student({
        no: req.body.no,
        studentId: req.body.studentId,
        name: req.body.name,
        image: req.body.image,
        phone: req.body.phone,
        course: req.body.course,
        branch: req.body.branch,
        specialization: req.body.specialization,
        skills: req.body.skills,
        is_available: req.body.is_available
    });

    console.log("New student:",student);
    await student.save(); //save product in DB
    console.log("✅ Student saved");

    res.json({ // response for frontend
        success:true,
        name: req.body.name
    })
     
})

app.listen(port,(errorrr)=>{
    if(!errorrr){
        console.log("Server Running on Port" +port);
    }else{
        console.log("Error:"+errorrr);
    }
})



