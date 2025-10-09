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

//way to store stuff in databse 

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

// ---------------------------------------------------------------------

// Send connection request (senderID and recieverID)

app.post("/connection/send", async (req, res) => {
  try {
    const { senderId, receiverId } = req.body;

    const existing = await Connection.findOne({ senderId, receiverId });

    if (existing) {
      return res.status(400).json({ message: "Request already sent" });
    }

    const connection = new Connection({ senderId, receiverId });
    await connection.save();
    res.json({ success: true, message: "Connection request sent" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});


// accept request (id is inside the cluster, inside the connection named database folder)

app.post("/connection/accept", async (req, res) => {
  try {
    const { requestId } = req.body;

    await Connection.findByIdAndUpdate(requestId, { status: "accepted" });
    res.json({ success: true, message: "Connection accepted" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// check if two peeps are connected for TESTING ONLY USING POSTMAN!!!!!!!
app.get("/connection/status/:userId/:targetId", async (req, res) => {
  try {
    const { userId, targetId } = req.params;
    const connection = await Connection.findOne({
      $or: [
        { senderId: userId, receiverId: targetId, status: "accepted" },
        { senderId: targetId, receiverId: userId, status: "accepted" }
      ]
    });

    res.json({ connected: !!connection });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// connection betweeen two students schema
const Connection = mongoose.model("Connection", {
  senderId: { 
    type: mongoose.Schema.Types.ObjectId, //id of sending student
    ref: "Student",
    required: true 
  },
  receiverId: { 
    type: mongoose.Schema.Types.ObjectId, //id of recieveing student
    ref: "Student",
    required: true
  },
  status: {
    type: String,
    enum: ["pending", "accepted", "rejected"], // enumeration, only the specific values can be there 
    default: "pending"
  },
  date: {
    type: Date,
    default: Date.now
  }
});

// USE IN APP TO SEE EACH STUDENT PROFILE (PRIVATE/PUBLIC INFO)
app.get("/student/:id/:viewerId", async (req, res) => {
  try {
    
    const { id, viewerId } = req.params;

    const student = await Student.findById(id).lean();
    if (!student) return res.status(404).json({ message: "Student not found" });

    // Check if viewer is connected
    const connection = await Connection.findOne({
      $or: [
        { senderId: id, receiverId: viewerId, status: "accepted" },
        { senderId: viewerId, receiverId: id, status: "accepted" }
      ]
    });

    // Hide private info if not connected, dont show phone number
    if (!connection) {
      delete student.phone;
    }

    res.json(student);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// --------------------------------------------------------------------------------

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


// app.post('/')

app.listen(port,(errorrr)=>{
    if(!errorrr){
        console.log("Server Running on Port" +port);
    }else{
        console.log("Error:"+errorrr);
    }
})



