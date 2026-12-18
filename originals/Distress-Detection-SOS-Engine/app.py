from fastapi import FastAPI
from pydantic import BaseModel
from main import review
app=FastAPI()
class Message(BaseModel):
    text:str
@app.post("/review")
def check(m:Message): return {"human_review_suggested":review(m.text)}
