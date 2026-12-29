module.exports = {
  safelist: ['mark-p', 'mark-l', 'mark-a'],
  content: ['./src/**/*.{html,js}'],
  theme: { extend: {
    fontFamily: { sans: ['"Plex Arabic"', 'Tahoma', 'sans-serif'], kufi: ['"Reem Kufi"', 'sans-serif'], num: ['"Kufi Num"', '"Plex Arabic"', 'sans-serif'] },
    colors: { paper: '#e9efe6', leaf: '#dbe6d9', ink: '#10261e', mute: '#52645a', deep: '#0a3a2f', zel: '#0d6e54', mint: '#a5e3c4', saf: '#f4ad1f', pom: '#b8284a' }
  } }
};
