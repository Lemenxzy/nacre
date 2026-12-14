#version 300 es
precision highp float;

// The same grid wraps the folded shell and the sphere. Z points toward the viewer.
layout(location = 0) in vec2 angles;
uniform float time;
uniform vec2 tilt;
uniform float aspect;
uniform bool pearl;
out vec3 pos;
out vec3 normal;
out vec2 uv;

mat2 turn(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, s, -s, c);
}

vec3 shell(float u, float v) {
  float t = time * .215;
  float lobe = 3. * u - .7 + .28 * sin(t);
  float r = 1.50 + .13 * cos(lobe);
  vec3 center = vec3(r * cos(u), r * sin(u), .58 * sin(lobe));
  vec3 radial = vec3(cos(u), sin(u), 0.);
  vec3 side = normalize(vec3(sin(u) * cos(lobe) * .68, -cos(u) * cos(lobe) * .68, 1.));
  // A rounded, flattened cross-section makes three half turns along the rim.
  vec2 section = vec2(cos(v), sin(v));
  section /= pow(dot(section * section, section * section), .25);
  float phase = v * 72. + 8. * u;
  section *= vec2(.87, .225) * (1. + .004 * cos(phase));
  section = turn(1.5 * u + .87 + .48 * sin(t) + .12 * sin(lobe)) * section;
  vec3 p = center + radial * section.x + side * section.y;
  p.yz = turn(-.52 + .09 * sin(t) + tilt.y) * p.yz;
  p.xz = turn(-.17 + .14 * sin(t * 1.3) + tilt.x) * p.xz;
  p.xy = turn(-.72 + .28 * sin(t * .75)) * p.xy;
  return p;
}

void main() {
  uv = angles;
  float u = angles.x, v = angles.y;
  if (pearl) {
    normal = vec3(cos(u) * cos(v), sin(v), sin(u) * cos(v));
    pos = normal * .592 + vec3(.03 + tilt.x * .22, .04 * sin(time * .5) + tilt.y * .22, .31);
  } else {
    pos = shell(u, v);
    vec3 tangent = normalize(shell(u + .0007, v) - shell(u - .0007, v));
    vec3 side = shell(u, v + .002) - shell(u, v - .002);
    normal = normalize(cross(tangent, side));
  }
  float scale = min(1., aspect / 1.22) / 2.66;
  float w = 1. - .072 * pos.z;
  gl_Position = vec4(scale * pos.x / aspect, scale * pos.y, -.18 * pos.z, w);
}
