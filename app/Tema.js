'use client';

import { App, ConfigProvider } from 'antd';
import es from 'antd/locale/es_ES';

// Mismos colores que globals.css: en hexadecimal porque Ant Design calcula variantes con ellos
const theme = {
  token: {
    colorPrimary: '#0a2fc4',
    colorLink: '#0a2fc4',
    colorText: '#141a33',
    colorTextBase: '#141a33',
    colorTextSecondary: '#565b75',
    colorTextDescription: '#565b75',
    colorTextPlaceholder: '#6b7088',
    colorBorder: '#d3d5cd',
    colorBorderSecondary: '#e4e5df',
    colorError: '#b3261e',
    colorBgMask: 'rgba(20, 26, 51, 0.35)',
    fontFamily: 'var(--fuente-texto), system-ui, sans-serif',
    fontSize: 15,
    borderRadius: 10,
    controlHeight: 38,
  },
  components: {
    Button: { fontWeight: 600, primaryShadow: 'none', defaultShadow: 'none', dangerShadow: 'none' },
    Modal: { borderRadiusLG: 18, titleFontSize: 20 },
    Segmented: { trackBg: '#ebece6', itemSelectedColor: '#141a33', borderRadius: 10 },
  },
};

export default function Tema({ children }) {
  return (
    <ConfigProvider theme={theme} locale={es}>
      <App message={{ maxCount: 2 }}>{children}</App>
    </ConfigProvider>
  );
}
