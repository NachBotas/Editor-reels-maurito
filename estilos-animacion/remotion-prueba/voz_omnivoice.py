import sys, time, torch, soundfile as sf
from omnivoice import OmniVoice
t0 = time.time()
m = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map="cpu", dtype=torch.float32)
print('load', round(time.time() - t0), 's', flush=True)
lines = ["¿Sabés por qué la mayoría pierde plata en el trading?", "No es el mercado.", "Es que entran sin un plan."]
for i, txt in enumerate(lines):
    for take in range(2):
        t = time.time(); a = m.generate(text=txt, instruct="male, young adult, moderate pitch")
        sf.write(f'p{i}_{take}.wav', a[0], 24000); print(i, take, round(len(a[0]) / 24000, 2), 's audio in', round(time.time() - t), 's', flush=True)
