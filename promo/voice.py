import asyncio,edge_tts,subprocess,imageio_ffmpeg as f
lines=["What if you could play your textbook?","I built Axiom Works to turn first-year lessons into playable missions.","Explore physics with virtual instruments.","See math in motion.","And write real Python to guide a robot.","Three subjects. Forty missions. Try Axiom Works today."]
async def gen(i,s):
 await edge_tts.Communicate(s,"en-US-AndrewNeural",rate="+5%").save(f"{i}.mp3")
async def main():
 await asyncio.gather(*(gen(i,s) for i,s in enumerate(lines)))
asyncio.run(main())
