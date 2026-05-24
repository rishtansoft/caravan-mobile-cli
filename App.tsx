import AppNavigator from "./app/AppNavigator";
import { ThemeProvider } from './app/theme/ThemeContext';

const App = () => {
  return (
    <ThemeProvider>
      <AppNavigator />
    </ThemeProvider>
  );
};

export default App;
