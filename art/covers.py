from PIL import Image, ImageOps, ImageEnhance
for name in ['understood','convenience','monk','me']:
 im=ImageOps.exif_transpose(Image.open(f'public/images/{name}.jpeg')).convert('RGB')
 if name=='me':
  im=ImageOps.fit(im,(400,400),centering=(.5,.34))
 else:
  im=ImageOps.fit(im,(864,456),centering={'understood':(.69,.5),'convenience':(.5,.58),'monk':(.5,.5)}[name])
  im=ImageEnhance.Color(im).enhance(.65 if name!='monk' else .41)
  toned=ImageOps.colorize(im.convert('L'),'#0a1526','#f8d293','#7e817c')
  im=Image.blend(im,toned,.32 if name!='monk' else .28)
 im.save(f'public/images/{name}.webp',quality=87)
