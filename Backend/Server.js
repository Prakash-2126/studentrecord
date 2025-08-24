const express = require('express');
const dotenv = require('dotenv');
      dotenv.config();
const mongoose = require('mongoose');
const razorpay = require('razorpay');
const jwt = require('jsonwebtoken');


const app = express();
app.use(express.json());  

//port
const PORT = process.env.PORT || 5000;

// MongoDB connection

mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
}).then(() => {
    console.log('Connected to MongoDB');
}).catch((err) => {
    console.error('Error connecting to MongoDB:', err);             
});

//schema
const studentSchema = new mongoose.Schema({
    name: { type:String, required: true },
    rollnumber: { type:String, required: true, unique: true },
    course: { type:String, required: true },
    marks: { type:Number, required: true }
});
const Student = mongoose.model('Student', studentSchema);

//router

// Create a new student
app.post('/createnewstudentrecodr', async (req,res) => {
    try {
    const { name, rollnumber, course, marks } = req.body;

    const recordExists = await Student.findOne({ rollnumber });
    if (recordExists) {
      return res.status(400).json({ message: 'Student already exists' });
    }

const student = await Student.create({ name, rollnumber, course, marks });

    res.status(201).json({
      success: true,
      student
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
})

// Get all students
app.get('/allstudent', async (req, res) => {
  try {
    const students = await Student.find();
    res.json({ success: true, students });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get a student by ID
app.get('/student/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update a student by ID
app.put('/updatestudent/:id', async (req, res) => {  
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!student) {         
      return res.status(404).json({ message: 'Student not found' });
    }                   
    res.json(student);
  } catch (error) { 
    res.status(500).json({ message: error.message });
  }     
});

// Delete a student by ID
app.delete('/deletestudent/:id', async (req, res) => {           
    try {
        const student = await Student.findByIdAndDelete(req.params.id);
        if (!student) {
        return res.status(404).json({ message: 'Student not found' });
        }
        res.json({ message: 'Student deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});
 

//app listen
app.listen(PORT, () => {
    console.log(`Server is running on port ${process.env.PORT}`);
});
