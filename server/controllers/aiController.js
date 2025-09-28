import OpenAI from "openai";
import sql from "../configs/db.js";
import { clerkClient } from "@clerk/express";
import axios from "axios";
import {v2 as cloudinary} from "cloudinary"
import fs from 'fs'
import pdf from 'pdf-parse/lib/pdf-parse.js'
import { GoogleGenAI } from "@google/genai";


const AI = new OpenAI({
    apiKey: process.env.GEMINI_API_KEY,
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
});


// Safely read text from different model response shapes
const getAIText = (resp) => {
  const m = resp?.choices?.[0]?.message;
  if (!m) return "";
  if (typeof m.content === "string") return m.content;
  if (Array.isArray(m.content)) {
    // Gemini via OpenAI wrapper sometimes returns parts with `.text`
    const firstPart = m.content.find(
      (p) => typeof p?.text === "string" && p.text.trim().length
    );
    if (firstPart) return firstPart.text;
  }
  return "";
};


//generate article
export const generateArticle= async (req, res)=>{
  try {
    const {userId} = req.auth()
    const {prompt, length}= req.body;
    const plan= req.plan;
    const free_usage= req.free_usage

    if(plan !=='premium' && free_usage>=10){
      return res.json({success: false, message:"Limit reached. Upgrade to premium"})
    }

      const response = await AI.chat.completions.create({
        model: "gemini-2.0-flash",
        messages: [
            {
                role: "user",
                content: prompt,
            },
        ],
        temperature:0.7,
        max_tokens:length,
      });
      
      const content= response.choices[0].message.content  //store the res

      //store content in db
      await sql`INSERT INTO creations (user_id, prompt, content, type)
      VALUES (${userId}, ${prompt}, ${content}, 'article')`;
    
      if(plan !== 'premium'){ //increase the credits of free usage
        await clerkClient.users.updateUserMetadata(userId,{
          privateMetadata:{
            free_usage: free_usage+1
          }
        })
      }
      res.json({success:true, content}) //to the frontend 
  } catch (error) {
    console.log(error.message)
    res.json({success:false, message:error.message})
  }
}


//generate blog
export const generateBlogTitle= async (req, res)=>{
  try {
    const {userId} = req.auth()
    const {prompt}= req.body;
    const plan= req.plan;
    const free_usage= req.free_usage

    if(plan !=='premium' && free_usage>=10){
      return res.json({success: false, message:"Limit reached. Upgrade to premium"})
    }

      const response = await AI.chat.completions.create({
        model: "gemini-2.0-flash",
        messages: [{ role: "user", content: prompt,} ],
        temperature:0.7,
        max_tokens:100,
      });
      
      const content= response.choices[0].message.content  //store the res

      //store content in db
      await sql`INSERT INTO creations (user_id, prompt, content, type)
      VALUES (${userId}, ${prompt}, ${content}, 'blog-title')`;
    
      if(plan !== 'premium'){ //increase the credits of free usage
        await clerkClient.users.updateUserMetadata(userId,{
          privateMetadata:{
            free_usage: free_usage+1
          }
        })
      }
      res.json({success:true, content})
  } catch (error) {
    console.log(error.message)
    res.json({success:false, message:error.message})
  }
}


// ---------- 3) Generate Image (gemini + Cloudinary) ----------
export const generateImage = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { prompt, publish } = req.body;
    const plan = req.plan;
    const free_usage = req.free_usage;

    if (!prompt?.trim()) {
      return res.status(400).json({ success: false, message: "Prompt is required." });
    }

    if (plan !== "premium") {
      return res.status(403).json({
        success: false,
        message: "This feature is only available for premium subscriptions.",
      });
    }

    // ✅ Generate image with Gemini
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image-preview",
      contents: prompt,
    });

    const parts = response.candidates?.[0]?.content?.parts || [];
    const imagePart = parts.find(p => p.inlineData?.data);

    if (!imagePart) {
      return res.status(500).json({ success: false, message: "Failed to generate image." });
    }

    // ✅ Convert base64 image
    const imageData = imagePart.inlineData.data;
    const base64Image = `data:image/png;base64,${imageData}`;

    // ✅ Upload to Cloudinary
    const uploadResult = await cloudinary.uploader.upload(base64Image, {
      folder: "creations",
      resource_type: "image",
    });

    const finalUrl = uploadResult.secure_url;

    // ✅ Save to DB
    await sql`
      INSERT INTO creations (user_id, prompt, content, type, publish)
      VALUES (${userId}, ${prompt}, ${finalUrl}, 'image', ${Boolean(publish)})
    `;

    res.json({ success: true, content: finalUrl, imageUrl: finalUrl });
  } catch (error) {
    console.error("❌ generateImage error:", error);
    res.status(500).json({ success: false, message: error.message || "Something went wrong!" });
  }
};





//remove background of a image
export const removeImageBackground= async (req, res)=>{
  try {
    const {userId} = req.auth()
    const image= req.file;
    const plan= req.plan;
      
    if(plan !=='premium'){
      return res.json({success: false, message:"This feature is only available for premium subscriptions"})
    }

   
//it will store img on cloudinary and then it'll return img url without bg
   const {secure_url}= await cloudinary.uploader.upload(image.path, {
    transformation: [ //remove bg
      {
        effect:'background_removal',
        background_removal:'remove_the_background'
      }
    ]
   }) //get the url of this img

      //store content in db
      await sql`INSERT INTO creations (user_id, prompt, content, type)
      VALUES (${userId}, 'Remove background form image', ${secure_url}, 'image')`;
    
     
      res.json({success:true, content: secure_url}) //send the img url as response
  } catch (error) {
    console.log(error.message)
    res.json({success:false, message:error.message})
  }
}



//remove image object
export const removeImageObject= async (req, res)=>{
  try {
    const {userId} = req.auth()
    const image= req.file;
    const {object}= req.body;
    const plan= req.plan;
      
    if(plan !=='premium'){
      return res.json({success: false, message:"This feature is only available for premium subscriptions"})
    }

   
//it will store img on cloudinary 
   const {public_id}= await cloudinary.uploader.upload(image.path)

   const imageUrl= cloudinary.url(public_id,{ //it will remove the object of an img and return the url of the img
    transformation:[{effect: `gen_remove:${object}`}],
    resource_type:'image'
   })
      //store content in db
      await sql`INSERT INTO creations (user_id, prompt, content, type)
      VALUES (${userId}, ${`Removed ${object} from image`}, ${imageUrl}, 'image')`;
    
     
      res.json({success:true, content: imageUrl}) //send the img url as response
  } catch (error) {
    console.log(error.message)
    res.json({success:false, message:error.message})
  }
}



//review resume
export const resumeReview = async (req, res) => {
  try {
    const { userId } = req.auth();
    const resume = req.file;
    const plan = req.plan;

    if (plan !== "premium") {
      return res.json({
        success: false,
        message: "This feature is only available for premium subscriptions",
      });
    }
    if (!resume?.path) {
      return res.json({ success: false, message: "Resume file is required." });
    }
    if (resume.size > 5 * 1024 * 1024) {
      return res.json({
        success: false,
        message: "Resume file size exceeds allowed size (5MB).",
      });
    }

    const dataBuffer = fs.readFileSync(resume.path);
    const pdfData = await pdf(dataBuffer);

    const prompt = `Review the following resume and provide constructive, concise feedback with short bullets under clear headings:
- Key strengths
- Gaps/risks
- Actionable improvements (phrasing, structure, metrics)

Resume Content:
${pdfData.text}`;

    const response = await AI.chat.completions.create({
      model: "gemini-2.0-flash",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.4,
      max_tokens: 1000,
    });

    const content = getAIText(response) || "No feedback generated.";

    await sql`
      INSERT INTO creations (user_id, prompt, content, type)
      VALUES (${userId}, 'Review the uploaded resume', ${content}, 'resume-review')
    `;

    res.json({ success: true, content });
  } catch (error) {
    console.error(
      "❌ resumeReview error:",
      error.response?.data || error.message || error
    );
    res
      .status(500)
      .json({ success: false, message: error.message || "Something went wrong" });
  }
};