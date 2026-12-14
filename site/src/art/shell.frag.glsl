#version 300 es
precision highp float;
in vec3 pos;
in vec3 normal;
in vec2 uv;
uniform vec3 brand;
uniform float time;
uniform float dark;
uniform float chroma;
uniform bool pearl;
out vec4 color;

float square(float x) { return x * x; }
float band(float x, float center, float width) {
  return exp(-square((x - center) / width));
}

// Large diffuse panels and narrow strip lights reflected in the lacquer.
vec3 studio(vec3 r) {
  float key = dot(r, normalize(vec3(-.52, .68, .55)));
  float light = .9 * smoothstep(.88, .99, key) + 1.5 * smoothstep(.985, .998, key);
  float line = band(r.y - .23 * r.x + .08 * r.z, .47, .095);
  float edge = band(r.x - .27 * r.z, .72, .08);
  float bounce = band(r.y + .3 * r.x, -.82, .15);
  return vec3(light + .58 * line + .27 * edge) + vec3(.27,.34,.52) * bounce;
}

void main() {
  vec3 view = normalize(vec3(0., 0., 13.9) - pos);
  vec3 n = normalize(normal);
  if (dot(n, view) < 0.) n = -n;
  vec3 base = mix(brand, vec3(.2,.14,.5), .08);
  float facing = max(0., dot(n, view));
  float fresnel = pow(max(0., 1. - facing), 3.);
  vec3 reflected = reflect(-view, n);
  float flow = .24 * sin(time * .4) + .85 * pos.x + 1.3 * pos.y;
  vec3 iridescence = .5 + .5 * cos(2.65 * flow + 3.4 * facing + vec3(.35, 2.44, 4.87));
  vec3 c;
  if (pearl) {
    // The inner pearl picks up a cool horizon and warm reflections from the shell.
    float diffuse = dot(n, normalize(vec3(-.42,.76,.48)));
    c = mix(.4 * base + .065, vec3(.88,.84,.97), smoothstep(-.78,.77,diffuse));
    c += .17 * (iridescence - .35);
    c += .24 * band(n.y + n.x * .38, -.7, .19) * vec3(1.,.74,.48);
    c = mix(c, base * .84 + .08, .42 * band(facing,.28,.18));
    c += studio(reflected) * .275;
    c += .62 * fresnel;
  } else {
    float across = dot(n, normalize(vec3(-.52,.8,.3)));
    float inner = smoothstep(.4, 1.8, length(pos.xy));
    float depth = smoothstep(-1.3,.95,pos.z);
    float shade = .15 + .28 * depth + .27 * inner + .28 * across;
    float phase = uv.y * 72. + 8. * uv.x;
    float aa = 1. - smoothstep(1.6, 4.8, fwidth(phase));
    float rib = .5 + .5 * cos(phase);
    vec3 body = mix(base * .5, base + .15, shade);
    body += .42 * (iridescence - .45) * chroma;
    body += vec3(.08,.21,.25) * chroma * smoothstep(.32,.8, n.y);
    body = mix(body, vec3(.99,.985,1.), smoothstep(.32,1.1,shade) * .65);
    body *= mix(1.,.78, dark);
    c = body * (.68 + .32 * depth);
    c += studio(reflected) * (.34 + .21 * fresnel);
    c += (.01 + .115 * rib) * aa * (.35 + .65 * inner);
    c -= .14 * aa * pow(1. - rib, 3.);
    c += .28 * fresnel * (.58 + .42 * inner);
    c *= .62 + .38 * smoothstep(.58,1.36,length(pos.xy));
  }
  c = max(c, vec3(.015));
  color = vec4(c / pow(1. + pow(c, vec3(6.)), vec3(1./6.)), 1.);
}
