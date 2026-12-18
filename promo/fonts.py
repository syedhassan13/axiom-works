from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
for name,w in [('archivo',900),('space-grotesk',700)]:
 f=TTFont('../node_modules/@fontsource-variable/'+name+'/files/'+name+'-latin-wght-normal.woff2')
 f=instantiateVariableFont(f,{'wght':w});f.flavor=None;f.save(name+'.ttf')
