import torch, soundfile as sf
from omnivoice import OmniVoice, VoiceClonePrompt
m = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map="cpu", dtype=torch.float32)
prompt = VoiceClonePrompt.load('voz_fija.pt'); torch.manual_seed(3)
a = m.generate(text="¿Sabés por qué la mayoría pierde plata en el trading? ... No es el mercado. ... Es que entran sin un plan.", language="es", voice_clone_prompt=prompt)
sf.write('full.wav', a[0], 24000); print('dur', round(len(a[0]) / 24000, 2))
