import sys,html
src,dst=sys.argv[1],sys.argv[2]
d='/home/claude/dyn/'
s=open(src,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80])
    s=s.replace(a,b)
# Hero: título en dos líneas
old_h1='<h1 data-en="Economic analysis applied to your &lt;span class=&quot;hl&quot;&gt;business&lt;/span&gt;">Análisis económico aplicado a tu <span class="hl">negocio</span></h1>'
en='<span class="dyn-l1">Economic analysis</span><span class="dyn-l2">applied to your business.</span>'
rep(old_h1,'<h1 data-en="'+html.escape(en,quote=True)+'"><span class="dyn-l1">Análisis económico</span><span class="dyn-l2">aplicado a tu negocio.</span></h1>')
# Frases guía bajo los botones del hero
prompts=('\n      <div class="dyn-prompts">'
 '<button type="button" onclick="dynOpenNeed()"><span class="ic">&darr;</span><span data-en="&lt;b&gt;Know what you need?&lt;/b&gt; Tap here, pick an option and we get started."><b>¿Ya sabés qué necesitás?</b> Tocá acá, elegí una opción y arrancamos.</span></button>'
 '<a href="#servicios"><span class="ic">&#9675;</span><span data-en="&lt;b&gt;Looking for ideas?&lt;/b&gt; Scroll down and discover everything we can analyze for you."><b>¿Buscás ideas?</b> Deslizá y descubrí todo lo que podemos analizar por vos.</span></a>'
 '</div>')
i=s.index('<div class="hero-cta">'); j=s.index('</div>',i)+6
s=s[:j]+prompts+s[j:]
# Curva "Seguí bajando" + cinta de palabras entre el hero y servicios
words=[('Estudios comparados','Comparative studies'),('Modelos','Models'),('Proyecciones','Projections'),('Escenarios','Scenarios'),('Riesgo','Risk'),('Inversión','Investment'),('Triple impacto','Triple impact'),('Financiamiento','Financing')]
sp=''.join('<span data-en="%s">%s</span>'%(e,w) for w,e in words)
band=('<div class="dyn-curve" aria-hidden="false"><div class="shape"></div><a href="#servicios" data-en="&lt;i&gt;&lt;/i&gt;Keep scrolling"><i></i>Seguí bajando</a></div>\n'
      '<div class="dyn-marquee" aria-hidden="true"><div class="tr">'+sp+sp+'</div></div>\n\n')
rep('<section id="servicios">',band+'<section id="servicios">')
# CSS y JS
rep('</head>',open(d+'dyn.css').read()+'\n</head>')
k=s.rindex('</body>'); s=s[:k]+open(d+'dyn.js').read()+'\n'+s[k:]
open(dst,'w',encoding='utf-8').write(s)
print('ok',len(s))
