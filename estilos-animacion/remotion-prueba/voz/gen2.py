# One fixed voice: design it once in Spanish, save it as a clone prompt, then reuse it for every line.
import os, torch, soundfile as sf
from omnivoice import OmniVoice, VoiceClonePrompt
m = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map="cpu", dtype=torch.float32)
REF_TXT = "Hola, ¿cómo andás? Hoy te voy a contar algo que nadie te dice sobre el trading."
if not os.path.exists('voz_fija.pt'):
    torch.manual_seed(7)
    a = m.generate(text=REF_TXT, language="es", instruct="male, young adult, moderate pitch")
    sf.write('ref.wav', a[0], 24000)
    m.create_voice_clone_prompt(ref_audio='ref.wav', ref_text=REF_TXT).save('voz_fija.pt')
prompt = VoiceClonePrompt.load('voz_fija.pt')
lines = ["¿Sabés por qué la mayoría pierde plata en el trading?", "No es el mercado.", "Es que entran sin un plan."]
for i, txt in enumerate(lines):
    torch.manual_seed(i)
    a = m.generate(text=txt, language="es", voice_clone_prompt=prompt)
    sf.write(f'q{i}.wav', a[0], 24000); print(i, round(len(a[0]) / 24000, 2), flush=True)
