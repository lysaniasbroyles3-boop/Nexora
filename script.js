"use strict";

/* ==========================================
   NEXORA BUSINESS DATA
========================================== */

const STORAGE_KEY = "nexora_business_data";

let data = {
  products: [],
  sales: []
};

try {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (saved) {
    const parsed = JSON.parse(saved);

    if (
      Array.isArray(parsed.products) &&
      Array.isArray(parsed.sales)
    ) {
      data = parsed;
    }
  }
} catch (error) {
  console.error("Could not load saved data:", error);
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/* ==========================================
   PAGE NAVIGATION
========================================== */

function showPage(pageId) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.toggle("active", page.id === pageId);
  });

  document.querySelectorAll(".nav-btn").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === pageId
    );
  });

  renderApp();
}

document.querySelectorAll(".nav-btn").forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});

document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.go);
  });
});

/* ==========================================
   INVENTORY
========================================== */

document.getElementById("productForm").addEventListener("submit", event => {
  event.preventDefault();

  const name = document.getElementById("productName").value.trim();
  const price = Number(document.getElementById("productPrice").value);
  const stock = Number(document.getElementById("productStock").value);

  if (
    !name ||
    !Number.isFinite(price) ||
    price <= 0 ||
    !Number.isInteger(stock) ||
    stock < 0
  ) {
    alert("Please enter a valid product name, price, and stock amount.");
    return;
  }

  data.products.push({
    id: Date.now() + Math.random(),
    name,
    price,
    stock
  });

  saveData();
  event.target.reset();
  renderApp();
});

/* ==========================================
   SALES
========================================== */

document.getElementById("saleForm").addEventListener("submit", event => {
  event.preventDefault();

  const productId = Number(document.getElementById("saleProduct").value);
  const quantity = Number(document.getElementById("saleQuantity").value);

  const product = data.products.find(item => item.id === productId);
  const message = document.getElementById("saleMessage");

  if (!product) {
    message.textContent = "Please select a product.";
    return;
  }

  if (!Number.isInteger(quantity) || quantity < 1) {
    message.textContent = "Enter a valid quantity.";
    return;
  }

  if (quantity > product.stock) {
    message.textContent = "Not enough stock available.";
    return;
  }

  product.stock -= quantity;

  data.sales.unshift({
    id: Date.now() + Math.random(),
    productName: product.name,
    quantity,
    total: product.price * quantity,
    date: new Date().toLocaleString()
  });

  saveData();

  message.textContent = "Sale recorded successfully!";
  document.getElementById("saleQuantity").value = 1;

  renderApp();
});

/* ==========================================
   RENDERING
========================================== */

function money(amount) {
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD"
  });
}

function renderProducts() {
  const list = document.getElementById("productList");
  const selector = document.getElementById("saleProduct");

  list.innerHTML = "";
  selector.innerHTML = '<option value="">Select a product</option>';

  if (data.products.length === 0) {
    list.textContent = "No products yet. Add your first product above!";
    return;
  }

  data.products.forEach(product => {
    const row = document.createElement("div");
    row.className = "product-row";

    const details = document.createElement("div");

    const name = document.createElement("strong");
    name.textContent = product.name;

    const info = document.createElement("p");
    info.textContent =
      `${money(product.price)} • ${product.stock} in stock`;

    details.append(name, info);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", () => {
      if (confirm(`Delete ${product.name}?`)) {
        data.products = data.products.filter(
          item => item.id !== product.id
        );

        saveData();
        renderApp();
      }
    });

    row.append(details, deleteButton);
    list.appendChild(row);

    const option = document.createElement("option");
    option.value = product.id;
    option.textContent =
      `${product.name} (${product.stock} available)`;

    option.disabled = product.stock === 0;
    selector.appendChild(option);
  });
}

function renderHistory() {
  const history = document.getElementById("salesHistory");
  history.innerHTML = "";

  if (data.sales.length === 0) {
    history.textContent = "No sales recorded yet.";
    return;
  }

  data.sales.forEach(sale => {
    const row = document.createElement("div");
    row.className = "sale-row";

    const details = document.createElement("div");

    const name = document.createElement("strong");
    name.textContent = sale.productName;

    const date = document.createElement("p");
    date.textContent =
      `${sale.quantity} sold • ${sale.date}`;

    details.append(name, date);

    const total = document.createElement("strong");
    total.textContent = money(sale.total);

    row.append(details, total);
    history.appendChild(row);
  });
}

function renderDashboard() {
  const revenue = data.sales.reduce(
    (sum, sale) => sum + sale.total,
    0
  );

  const orders = data.sales.reduce(
    (sum, sale) => sum + sale.quantity,
    0
  );

  const lowStock = data.products.filter(
    product => product.stock <= 5
  ).length;

  document.getElementById("totalRevenue").textContent = money(revenue);
  document.getElementById("totalOrders").textContent = orders;
  document.getElementById("totalProducts").textContent = data.products.length;
  document.getElementById("lowStock").textContent = lowStock;
}

function renderApp() {
  renderDashboard();
  renderProducts();
  renderHistory();
}

renderApp();

/* ==========================================
   NEXORA DOCS APPLICATION MANAGER
========================================== */

const NEXORA_APPS = {
  docs: {
    name: "NEXORA Docs",
    location: "docs/index.html",
    installed: false
  }
};

async function checkDocsInstallation() {
  const status = document.getElementById("docsStatus");
  const button = document.getElementById("docsButton");

  try {
    const response = await fetch(
      NEXORA_APPS.docs.location,
      { method: "GET" }
    );

    NEXORA_APPS.docs.installed = response.ok;

  } catch (error) {
    NEXORA_APPS.docs.installed = false;
  }

  if (NEXORA_APPS.docs.installed) {
    status.textContent = "Installed and ready!";
    button.textContent = "Open Docs";

    document.getElementById("docsWelcome").style.display = "flex";

  } else {
    status.textContent = "Feature Unavailable";
    button.textContent = "Feature Unavailable";
    button.disabled = true;
  }
}

function openDocs() {
  if (!NEXORA_APPS.docs.installed) {
    document.getElementById("docsStatus").textContent =
      "Feature Unavailable";

    return;
  }

  window.location.href = NEXORA_APPS.docs.location;
}

function closeDocsPopup() {
  document.getElementById("docsWelcome").style.display = "none";
}

checkDocsInstallation();

/* ==========================================
   CINEMATIC NEXORA INTRO
========================================== */

const $ = q => document.querySelector(q);

const c = $("#scene");
const r = $("#river");

let W, H;

const cl = (v, a = 0, b = 1) =>
  Math.min(b, Math.max(a, v));

const E = t =>
  t < .5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2;

const seg = (t, a, b) =>
  E(cl((t - a) / (b - a)));

const lp = (a, b, k) => a + (b - a) * k;

function rs() {
  const q = Math.min(devicePixelRatio || 1, 1.5) * .75;

  W = innerWidth;
  H = innerHeight;

  for (const canvas of [c, r]) {
    canvas.width = Math.round(W * q);
    canvas.height = Math.round(H * q);
  }
}

addEventListener("resize", rs);
rs();

/* ==========================================
   SHARED GLSL
========================================== */

const C = `precision highp float;
uniform vec2 R;
uniform float T,U;
const vec3 L=vec3(-.61,.68,.41);

float h1(vec2 p){
  p=fract(p*vec2(.1031,.1030));
  p+=dot(p,p.yx+33.33);
  return fract((p.x+p.y)*p.x);
}

float no(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(
    mix(h1(i),h1(i+vec2(1.,0.)),f.x),
    mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),
    f.y
  );
}

float fbm(vec2 p){
  float a=.5,s=0.;
  for(int i=0;i<5;i++){
    s+=a*no(p);
    p=p*2.03+vec2(17.1,9.2);
    a*=.5;
  }
  return s;
}

vec3 hzc(){
  return mix(vec3(.14,.28,.58),vec3(.36,.14,.58),U);
}

vec3 sky(vec3 d){
  float y=max(d.y,0.),m=max(dot(d,L),0.);
  vec3 c=mix(
    hzc(),
    mix(vec3(.01,.03,.11),vec3(.05,.012,.12),U),
    pow(y,.45)
  );

  c+=vec3(.5,.6,.9)*(
    pow(m,60.)*.5+
    pow(m,300.)*1.5+
    pow(m,6.)*.06
  )+vec3(1.,.97,.9)*smoothstep(.9992,.9996,m)*3.;

  if(d.y>0.){
    vec2 sp=d.xz/(d.y+.25)*60.;
    vec2 g=floor(sp),f=fract(sp)-.5;
    float r=h1(g);
    vec2 o=(vec2(h1(g+3.1),h1(g+7.7))-.5)*.6;

    float st=step(.975,r)*(1.-smoothstep(0.,.09,length(f-o)));

    c+=vec3(.7,.85,1.)*st*
      (.6+.4*sin(T*2.+r*90.))*
      smoothstep(.04,.35,d.y)*
      (1.-min(m*3.,1.))*2.;
  }

  return c;
}

vec4 cld(vec3 o,vec3 d,float H,float sc,float cv,float tm){
  if(abs(d.y)<.004)return vec4(0.);

  float t=(H-o.y)/d.y;
  if(t<=0.||t>tm)return vec4(0.);

  vec2 p=(o.xz+d.xz*t)*sc+vec2(T*.03,T*.016);

  float f=fbm(p);
  float f2=fbm(p+L.xz*.3);
  float den=smoothstep(cv,cv+.25,f);
  float li=clamp((f-f2)*2.6+.5,0.,1.);

  vec3 dk=mix(vec3(.04,.07,.16),vec3(.14,.05,.22),U);
  vec3 lt=mix(vec3(.75,.85,1.),vec3(.9,.68,1.),U);

  vec3 c=mix(dk,lt,li*li)+
    (1.-den)*pow(max(dot(d,L),0.),6.)*.5*lt;

  return vec4(
    c,
    den*smoothstep(0.,.08,abs(d.y))*
    smoothstep(0.,150.,abs(o.y-H))*
    exp(-t*.00004)
  );
}
`;

const post = `c*=1.6;
c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
c=pow(clamp(c,0.,1.),vec3(.85));
c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.15);
c*=1.-.4*dot(uv,uv);
c+=(h1(gl_FragCoord.xy+fract(T)*91.)-.5)*.025;
gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;

/* ==========================================
   GRASS, MOUNTAIN AND CLOUD SCENE
========================================== */

const FS_SCENE = C + `
uniform float P,A,Rl,F;

float ter(vec2 p,float n){
  float z=smoothstep(1200.,4200.,p.y),s=0.,a=1.;
  vec2 q=p*.00028;
  q+=(vec2(no(q*.6),no(q*.6+7.))-.5)*1.2;

  for(int i=0;i<8;i++){
    if(float(i)>=n)break;
    float r=1.-abs(2.*no(q)-1.);
    s+=a*r*r;
    q=q*2.1+vec2(3.1,1.7);
    a*=.5;
  }

  float pk=exp(-pow(
    length((p-vec2(0.,6200.))*vec2(.00048,.00033)),
    1.5
  ));

  return (s*1100.+pk*1700.)*z+
    no(p*.004)*.8+
    no(p*.05)*.12;
}

vec3 sur(vec3 p,vec3 n){
  float h=p.y,nz=fbm(p.xz*.006);

  vec3 rock=mix(
    vec3(.38,.18,.45),
    vec3(.6,.32,.22),
    nz
  )*(.5+nz)*
  (.6+.8*fbm(p.xz*.09+p.y*.05))*
  (.8+.4*no(vec2(p.y*.04,p.x*.002)));

  vec3 gr=vec3(.1,.38,.12)*(.6+nz);
  vec3 sn=vec3(.92,.96,1.);

  float sw=smoothstep(
    1450.,1850.,
    h+nz*450.+(n.y-.6)*500.
  )*smoothstep(
    .3,.62,
    n.y+(fbm(p.xz*.02)-.5)*.35
  );

  vec3 al=mix(
    mix(gr,rock,smoothstep(120.,650.,h)),
    sn,
    sw
  );

  return al*(
    vec3(.12,.2,.46)*(.5+.5*n.y)+
    vec3(1.5,1.15,1.05)*max(dot(n,L),0.)+
    vec3(.5,.2,.6)*pow(1.-n.y,3.)*.15
  );
}

vec3 grs(vec3 o,vec3 d,float gy,vec3 base){
  if(d.y>-.02)return base;

  for(int i=0;i<20;i++){
    float rel=1.-float(i)/20.;
    float hh=.55*rel;
    float tt=(gy+hh-o.y)/d.y;

    if(tt<0.)continue;

    vec2 q=(o+d*tt).xz;

    q.x+=sin(T*2.2+q.y*.9+q.x*.4)*hh*.3+
      sin(T*.8+q.x*.3)*hh*.25;

    q*=70.;

    vec2 id=floor(q),fq=fract(q)-.5;
    float r=h1(id),bl=.18+.37*r;
    vec2 j=(vec2(h1(id+11.),h1(id+23.))-.5)*.5;

    if(r>.05&&hh<bl&&length(fq-j)<mix(.3,.05,hh/bl)){
      vec3 tip=mix(
        vec3(.12,.5,.12),
        vec3(.55,.8,.2),
        h1(id+5.)
      );

      vec3 c=mix(
        vec3(.02,.1,.03),
        tip,
        hh/bl
      )*(.9+.7*h1(id+9.));

      float fl=step(.94,h1(id+17.))*step(.8,hh/bl);

      vec3 fc=mix(
        vec3(1.,.35,.6),
        vec3(1.,.85,.2),
        step(.5,h1(id+19.))
      );

      c=mix(c,fc*.9,fl);

      return c+
        vec3(.2,.35,.4)*
        pow(hh/bl,3.)*
        max(sin(T*1.3+r*30.),.1);
    }
  }

  return vec3(.03,.1,.04);
}

void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;

  uv=mat2(
    cos(Rl),-sin(Rl),
    sin(Rl),cos(Rl)
  )*uv;

  float cp=cos(P),sp=sin(P);

  vec3 ro=vec3(0.,A,0.);
  vec3 rd=normalize(
    vec3(0.,sp,cp)*F+
    vec3(1.,0.,0.)*uv.x+
    vec3(0.,cp,-sp)*uv.y
  );

  vec3 c;

  float t=1.,tp=1.;
  bool hit=false;

  for(int i=0;i<128;i++){
    vec3 p=ro+rd*t;

    if(p.y>3600.&&rd.y>0.)break;

    float h=p.y-ter(p.xz,4.);

    if(h<.04+t*.0007){
      hit=true;
      break;
    }

    tp=t;
    t+=max(h*.7,t*.1+.4);

    if(t>60000.)break;
  }

  float tt=1e5;

  if(hit){
    for(int i=0;i<6;i++){
      float m=.5*(t+tp);
      vec3 p=ro+rd*m;

      if(p.y-ter(p.xz,4.)<.04+m*.0007)
        t=m;
      else
        tp=m;
    }

    tt=t;

    vec3 p=ro+rd*t;
    float e=t*.0006+.5;

    vec3 n=normalize(vec3(
      ter(p.xz-vec2(e,0.),8.)-ter(p.xz+vec2(e,0.),8.),
      2.*e,
      ter(p.xz-vec2(0.,e),8.)-ter(p.xz+vec2(0.,e),8.)
    ));

    n=normalize(
      n+
      (vec3(fbm(p.xz*.35),0.,fbm(p.xz*.35+9.))-.5)*
      .3*(1.-smoothstep(200.,2500.,t))
    );

    c=sur(p,n);

    float sh=1.;

    for(int i=1;i<14;i++){
      float ss=float(i*i)*18.;
      vec3 q=p+L*ss;
      sh=min(sh,clamp(8.*(q.y-ter(q.xz,4.))/ss,0.,1.));
    }

    c*=.42+.58*sh;

    float gd=1.-smoothstep(12.,90.,t);

    if(gd>0.&&n.y>.8)
      c=mix(c,grs(ro,rd,p.y,c),gd);

    c=c*exp(-t*vec3(.00003,.00004,.00006))+
      hzc()*.85*(1.-exp(-t*.00006));

    c=mix(
      c,
      hzc()*.9,
      .35*exp(-max(p.y,0.)*.0016)*
      (1.-exp(-t*.0004))
    );

  } else {
    c=sky(rd);
  }

  vec4 k=cld(ro,rd,2600.,.00021,.46,tt);
  c=mix(c,k.rgb,k.a);

  k=cld(ro,rd,650.,.00035,.5,tt);
  c=mix(c,k.rgb,k.a*.9);

  ` + post;

/* ==========================================
   NIGHT RIVER
========================================== */

const FS_WATER = C + `
uniform vec2 M;

float wv(vec2 p){
  return fbm(p*vec2(.45,1.)+vec2(0.,T*.6))*.5+
    fbm(p*2.6-vec2(T*.35,0.))*.14;
}

float mh(float x){
  float r=1.-abs(2.*no(vec2(x*2.2+3.,1.))-1.);
  return .05+.22*r*r+.04*fbm(vec2(x*9.,2.));
}

vec3 mc(float y,float h){
  return mix(
    mix(vec3(.06,.1,.3),vec3(.18,.05,.32),U),
    mix(vec3(.55,.68,.95),vec3(.8,.6,.98),U)*1.1,
    smoothstep(h*.55,h,y)*.85
  )+hzc()*.12;
}

void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;

  vec3 ro=vec3(0.,2.4,0.);
  vec3 rd=normalize(vec3(uv.x+M.x,uv.y-.08+M.y,1.25));
  vec3 c;

  float hl=mh(rd.x);

  if(rd.y<0.){
    float t=min(-ro.y/rd.y,30000.);
    vec2 p=ro.xz+rd.xz*t;

    float e=.04+t*.002;
    float k=.5/(1.+t*.004);

    vec3 n=normalize(vec3(
      (wv(p-vec2(e,0.))-wv(p+vec2(e,0.)))*k,
      2.*e,
      (wv(p-vec2(0.,e))-wv(p+vec2(0.,e)))*k
    ));

    vec3 rr=reflect(rd,n);
    rr.y=abs(rr.y)+.01;

    vec3 rs=sky(rr);
    vec3 o2=vec3(p.x,2.,p.y);

    vec4 k1=cld(o2,rr,1700.,.0004,.42,1e6);
    rs=mix(rs,k1.rgb,k1.a);

    k1=cld(o2,rr,3600.,.0002,.38,1e6);
    rs=mix(rs,k1.rgb,k1.a);

    float hr=mh(rr.x);
    rs=mix(
      rs,
      mc(rr.y,hr),
      1.-smoothstep(hr-.003,hr+.003,rr.y)
    );

    float fr=.04+.96*pow(
      1.-clamp(dot(-rd,n),0.,1.),
      5.
    );

    float ml=max(dot(rr,L),0.);

    c=mix(
      mix(vec3(.01,.05,.14),vec3(.06,.015,.14),U),
      rs,
      fr
    );

    c+=vec3(.9,.92,1.)*(
      pow(ml,500.)*3.+
      pow(ml,40.)*.12
    );

    c=mix(c,hzc()*.8,1.-exp(-t*.0007));

  } else {
    c=sky(rd);

    vec4 k1=cld(ro,rd,1700.,.0004,.42,1e6);
    c=mix(c,k1.rgb,k1.a);

    k1=cld(ro,rd,3600.,.0002,.38,1e6);
    c=mix(c,k1.rgb,k1.a);

    c=mix(
      c,
      mc(rd.y,hl),
      1.-smoothstep(hl-.003,hl+.003,rd.y)
    );
  }

  ` + post;

/* ==========================================
   WEBGL SETUP
========================================== */

function mk(cv, fs) {
  const g = cv.getContext("webgl", {
    antialias: false,
    alpha: false
  });

  if (!g) return null;

  const sh = (ty, src) => {
    const o = g.createShader(ty);

    g.shaderSource(o, src);
    g.compileShader(o);

    if (!g.getShaderParameter(o, g.COMPILE_STATUS)) {
      console.error(g.getShaderInfoLog(o));
      return null;
    }

    return o;
  };

  const vertexShader = sh(
    g.VERTEX_SHADER,
    "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"
  );

  const fragmentShader = sh(g.FRAGMENT_SHADER, fs);

  if (!vertexShader || !fragmentShader) return null;

  const p = g.createProgram();

  g.attachShader(p, vertexShader);
  g.attachShader(p, fragmentShader);
  g.linkProgram(p);

  if (!g.getProgramParameter(p, g.LINK_STATUS)) {
    console.error(g.getProgramInfoLog(p));
    return null;
  }

  g.useProgram(p);

  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());

  g.bufferData(
    g.ARRAY_BUFFER,
    new Float32Array([-1,-1,3,-1,-1,3]),
    g.STATIC_DRAW
  );

  const l = g.getAttribLocation(p, "a");

  g.enableVertexAttribArray(l);
  g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);

  return { g, cv, p };
}

function draw(o, t, v) {
  if (!o) return;

  const g = o.g;

  g.viewport(0, 0, o.cv.width, o.cv.height);

  g.uniform2f(
    g.getUniformLocation(o.p, "R"),
    o.cv.width,
    o.cv.height
  );

  g.uniform1f(
    g.getUniformLocation(o.p, "T"),
    t
  );

  for (const k in v) {
    g.uniform1f(
      g.getUniformLocation(o.p, k),
      v[k]
    );
  }

  g.drawArrays(g.TRIANGLES, 0, 3);
}

const G = mk(c, FS_SCENE);
const G2 = mk(r, FS_WATER);

let pur = 0;
let mx = 0;
let my = 0;
let tx = 0;
let ty = 0;

addEventListener("pointermove", e => {
  tx = (e.clientX / W - .5) * .1;
  ty = -(e.clientY / H - .5) * .05;
});

/* ==========================================
   CAMERA AND TITLE TIMELINE
========================================== */

function intro(t) {
  const a = seg(t, 6.5, 13);

  const P =
    -1.52 +
    .1 * seg(t, 0, 7) +
    1.3 * seg(t, 7, 11.4) +
    1.22 * seg(t, 11.4, 14) +
    .008 * Math.sin(t * 1.3) +
    .004 * Math.sin(t * 3.1);

  draw(G, t, {
    U: 0,
    P,
    A: 1.5 + 1500 * Math.pow(a, 1.7),
    Rl: .02 * Math.sin(t * .7),
    F: 1.6 - .55 * Math.sin(Math.PI * cl((t - 6) / 8))
  });

  c.style.opacity = 1 - seg(t, 17.5, 20.2);

  const tt = $("#tt");
  const ls = lp(.8, .4, seg(t, 13, 18)) + "em";

  $("#title").style.opacity =
    seg(t, 13, 15) * (1 - seg(t, 17.2, 19.2));

  tt.style.letterSpacing = ls;
  tt.style.paddingLeft = ls;
}

/* ==========================================
   CINEMATIC LOGIN
========================================== */

const f = $("#f");
const em = $("#em");
const pw = $("#pw");
const btn = $("#go");
const card = $("#card");

$("#eye").onclick = () => {
  pw.type = pw.type === "password" ? "text" : "password";
};

function flipBg() {
  const PS = "perspective(1400px) rotateY(";

  r.animate(
    [
      { transform: PS + "0)" },
      { transform: PS + "90deg)" }
    ],
    {
      duration: 650,
      easing: "ease-in",
      fill: "forwards"
    }
  ).onfinish = () => {
    pur = 1;

    r.animate(
      [
        { transform: PS + "-90deg)" },
        { transform: PS + "0)" }
      ],
      {
        duration: 650,
        easing: "ease-out",
        fill: "forwards"
      }
    );
  };
}

/* ==========================================
   OPEN THE MAIN NEXORA APP
========================================== */

function enterNexora() {
  const cinematic = document.getElementById("cinematic");
  const app = document.getElementById("app");

  cinematic.classList.add("leave");

  setTimeout(() => {
    cinematic.style.display = "none";
    app.style.display = "block";

    document.body.style.overflow = "auto";

    renderApp();
  }, 900);
}

/* ==========================================
   LOGIN SUBMISSION
========================================== */

f.onsubmit = e => {
  e.preventDefault();

  if (btn.classList.contains("loading") || pur) return;

  if (!/\S+@\S+/.test(em.value) || !pw.value) {
    card.classList.remove("shake");
    void card.offsetWidth;
    card.classList.add("shake");
    return;
  }

  btn.classList.add("loading");

  setTimeout(() => {
    btn.classList.remove("loading");
    btn.firstElementChild.textContent = "\u2713";

    flipBg();
  }, 1200);

  setTimeout(() => {
    card.classList.add("purple");

    $("#fw").style.display = "none";
    $("#ok").style.display = "block";
  }, 2200);

  // Connect the successful login animation to NEXORA.
  setTimeout(() => {
    enterNexora();
  }, 3900);
};

/* ==========================================
   NEXORA CINEMATIC ENGINE 2.0
   Smooth timing + optimized rendering
========================================== */

const cinematicStart = performance.now();
const login = $("#login");

let off =
  (matchMedia("(prefers-reduced-motion: reduce)").matches || !G)
    ? 20.7
    : 0;

let shown = false;
let T = 0;
let done = false;
let animationFrame = null;
let lastFrame = 0;

const INTRO_DURATION = 20.6;
const TARGET_FRAME_TIME = 1000 / 60;

function finishIntro() {
  if (done) return;

  done = true;

  c.style.opacity = "0";

  setTimeout(() => {
    c.style.display = "none";
    $("#title").style.display = "none";
  }, 1000);
}

function skipIntro() {
  off += Math.max(0, 17.4 - T);
}

$("#skip").addEventListener("click", skipIntro);

function loop(now) {
  animationFrame = requestAnimationFrame(loop);

  // Limit unnecessary rendering
  if (now - lastFrame < TARGET_FRAME_TIME) return;

  lastFrame = now;

  T = (now - cinematicStart) / 1000 * 1.3 + off;

  // MAIN CINEMATIC
  if (T < INTRO_DURATION && G) {
    intro(T);
  } else {
    finishIntro();
  }

  // WATER REFLECTIONS
  if (T > 15.2 && G2 && !document.hidden) {
    mx += (tx - mx) * 0.035;
    my += (ty - my) * 0.035;

    G2.g.uniform2f(
      G2.g.getUniformLocation(G2.p, "M"),
      mx,
      my
    );

    draw(G2, now / 1000, { U: pur });
  }

  // LOGIN REVEAL
  if (!shown && T > 17.6) {
    shown = true;
    login.classList.add("show");
  }

  if (T > 17) {
    $("#skip").style.display = "none";
  }
}

// Pause expensive graphics when the tab is hidden
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && !done) {
    lastFrame = 0;
  }
});

requestAnimationFrame(loop);


