const isProd = process.env.NODE_ENV === "production";

const config = {
 plugins: {
  "@tailwindcss/postcss": isProd ? { optimize: true } : {},
  ...(isProd
   ? { "@csstools/postcss-cascade-layers": {} }
   : {}),
 },
};

export default config;