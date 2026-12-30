// 물결진 유리 뒤에서 약한 색 조명이 천천히 켜졌다 꺼지는 배경
export const VERTEX = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

export const FRAGMENT = `precision highp float;
#define POWER .19         // 빛의 세기
#define ROW 1.1           // 조명 줄 사이의 간격(화면 높이 단위)
uniform vec2 R;      // 캔버스 크기(px)
uniform float T;     // 초
uniform float S;     // 스크롤(화면 높이 단위)
uniform vec3 M;      // 포인터 위치와 세기

float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }

// 스포트라이트. 페이지의 한 자리에 달려 있고, 대부분 꺼져 있다가 천천히 켜졌다 꺼진다.
vec3 lamp(vec2 p, float row, float side){
  float asp = R.x / R.y;
  float seed = row * 2. + side;
  float turn = T / 16. + side * .5 + hash(vec2(row, 3.7)) * .3;   // 16초에 한 번, 한 줄의 둘이 번갈아 켜진다
  float on = pow(sin(fract(turn) * 3.1416), 2.);
  float n = floor(turn);
  vec2 at = vec2((hash(vec2(n, seed + 11.)) - .5) * .9 * asp, (row + .5 + (hash(vec2(n, seed + 47.)) - .5) * .6) * ROW);
  at += vec2(sin(T * .09 + seed * 5.), cos(T * .07 + seed * 3.)) * .07;
  vec2 d = (p - at) / (.40 * mix(.6, 1., min(asp, 1.)));
  d = vec2(d.x * .9 + d.y * .35, d.y * .8 - d.x * .2);   // 비스듬히 떨어진 타원
  float r = dot(d, d);
  float hue = mod(seed + n, 3.);
  vec3 core = hue < .5 ? vec3(.18, .78, .76) : hue < 1.5 ? vec3(.20, .66, 1.0) : vec3(.22, .84, .58);   // 청록, 파랑, 초록
  vec3 rim = hue < .5 ? vec3(.02, .36, .50) : hue < 1.5 ? vec3(.02, .32, .66) : vec3(.02, .44, .42);    // 더 어두운 청록 쪽으로
  return on * mix(rim, core, exp(-r * 2.6)) * (exp(-r * 1.4) * .75 + exp(-r * 5.) * .25);
}
vec3 lights(vec2 p){
  vec3 c = vec3(0.);
  float row = floor(p.y / ROW);
  for (int i = -1; i <= 1; i++){
    c += lamp(p, row + float(i), 0.) + lamp(p, row + float(i), 1.);
  }
  vec2 m = (p - M.xy + vec2(0., S)) / .2;
  return c + vec3(.36, .72, .74) * .3 * M.z * exp(-dot(m, m));
}
vec3 finish(vec3 c){
  c = vec3(.039, .039, .035) + max(c, 0.) * POWER;
  float l = dot(c * c, vec3(.2126, .7152, .0722)) / .022;   // 빛이 겹쳐도 회색 글자가 읽히는 밝기까지만
  c /= pow(1. + l * l * l, 1. / 6.);
  return c + (hash(gl_FragCoord.xy) - .5) / 255.;
}

// 가로로 눕는 물결. 빛이 꺾이는 방향(xy)과 밝기(z)를 돌려준다.
// 고리나 가는 선이 생기면 생물처럼 보여서, 결은 끊기지 않고 나란히만 흐르게 한다.
vec3 ripples(vec2 p){
  float w = p.y * 19. + sin(p.x * 2.1 + p.y * 1.3) * 1.9 + sin(p.x * 4.7 - p.y * 2.2) * .7;
  float s = .5 + .5 * sin(w + .7);
  return vec3(vec2(.12, 1.) * cos(w) * .30, .50 + .62 * s * s);
}
void main(){
  vec2 p = (gl_FragCoord.xy - .5 * R) / R.y - vec2(0., S);   // 페이지 위의 자리
  vec3 g = ripples(p);
  vec3 c;
  c.r = lights(p + g.xy * .30).r; c.g = lights(p + g.xy * .34).g; c.b = lights(p + g.xy * .39).b;  // 색마다 다르게 꺾인다
  gl_FragColor = vec4(finish(c * g.z), 1.);
}`;
