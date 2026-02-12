import { Provider } from 'react-redux';
import Home from './features/home/components/Home';
import { store } from './store';
import { Route, Routes } from 'react-router-dom';

function App() {
  
  return (
    <Provider store={store}>
        <Routes>
          <Route path='/' element={<Home/>}></Route>
        </Routes>
    </Provider>
    
  );
}

export default App;