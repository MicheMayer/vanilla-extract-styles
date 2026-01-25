import type { Preview } from '@storybook/react-vite'
import lightTheme from '../stories/themes/light-theme.css'
import darkTheme from '../stories/themes/dark-theme.css'
import typographyTheme from '../stories/themes/typography-theme.css'
import { themeSwitch } from '../stories/themes/prefered-color-switch.css'

export const colorThemes: Record<string, string> = {
    light: lightTheme,
    dark: darkTheme,
}

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
  },
  globalTypes: {
    theme: {
      description: 'Global theme for components',
      toolbar: {
        // The label to show for this toolbar item
        title: 'Theme',
        icon: 'circlehollow',
        // Array of plain string values or MenuItem shape (see below)
        items: ['user-preference', 'light', 'dark'],
        // Change title based on selected value
        dynamicTitle: true,
      },
    },
  },
  decorators: [
    (Story, context) => {
      const selectedTheme = context.globals.theme || 'user-preference';
      const theme = selectedTheme === 'user-preference' ? themeSwitch : colorThemes[selectedTheme];

      return (<div className={[theme, typographyTheme].join(' ')}>
        <Story />
      </div>);
    },
  ],
};

export default preview;