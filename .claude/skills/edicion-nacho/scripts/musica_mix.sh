#!/usr/bin/env bash
# Uso: musica_mix.sh video_final_con_imagen.mp4 voz_y_sfx_sin_musica.wav pista_musica inicio_s salida.mp4
# Ojo: la llave del ducking lleva un ruido inaudible: si la voz queda en silencio digital total (el final), el compresor mataba la música.
# FADEOUT=segundos de fundido final de la música (def. 0,3: Nacho quiere que la música llegue hasta el final).
# Cama ambiental + capa binaural suave (196/202 Hz = 6 Hz), que baja sola cuando habla (sidechain) y sube un poco en las pausas.
set -e
V="$1"; A="$2"; M="$3"; SS="$4"; OUT="$5"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$A")
L=$(ffmpeg -hide_banner -i "$A" -af ebur128 -f null - 2>&1 | grep -E "^ +I:" | tail -1 | awk '{print $2}')
BED=${BED:-18}   # cuántos dB por debajo de la voz queda la música (antes del ducking)
DM=$(echo "$D + 3" | bc)   # la música entra 3 s más larga: si no, el mezclador la cortaba antes del final
PADI=$(echo "$L - $BED" | bc); BINV=$(echo "$L - $BED - 12 + 21" | bc)
ffmpeg -v error -y -ss "$SS" -t "$DM" -i "$M" -f lavfi -t "$DM" -i "sine=f=196:sample_rate=48000" -f lavfi -t "$DM" -i "sine=f=202:sample_rate=48000" -i "$A" -filter_complex "
[0:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=$PADI:TP=-3:LRA=11[pad];
[1:a][2:a]join=inputs=2:channel_layout=stereo,volume=${BINV}dB,volume=${BIN:-1}[bin];
[pad][bin]amix=inputs=2:normalize=0,afade=t=in:d=1.2,afade=t=out:st=$(echo "$D - ${FADEOUT:-0.3}" | bc):d=${FADEOUT:-0.3}[bed];
[3:a]highpass=f=80,acompressor=threshold=0.1:ratio=3:attack=8:release=120:makeup=2,equalizer=f=3200:t=q:w=1:g=2.5,asplit=2[vo][k0];
anoisesrc=a=0.00002:c=white:r=48000:d=$D,aformat=channel_layouts=mono[nz];
[k0]aformat=channel_layouts=mono[k1];[k1][nz]amix=inputs=2:normalize=0:duration=first[key];
[bed][key]sidechaincompress=threshold=0.03:ratio=4:attack=60:release=700:makeup=1[duck];
[vo][duck]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-11.5:TP=-1.2:LRA=9,alimiter=limit=0.8:level=disabled[mix]" -map "[mix]" -ar 48000 -c:a pcm_s16le "${OUT%.mp4}_mix.wav"
ffmpeg -v error -y -i "$V" -i "${OUT%.mp4}_mix.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "$OUT"
ffmpeg -hide_banner -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
