import {BrowserRouter as Router , Routes, Route} from "react-router-dom";
import Form from "./login";
import Home from "./home";
import Users from "./users";
import Add_Users from "./add_users";
import Analytics from "./analytics";
import Setting from "./setting";
export default function App(){
  return(
    <Router>
      <Routes>
        <Route path="/" element={<Form/>}/>
        <Route path="/Home" element={<Home/>}/>
        <Route path="/Users" element={<Users/>}/>
        <Route path="/Add_Users" element={<Add_Users/>}/>
        <Route path="/Analytics" element={<Analytics/>}/>
        <Route path="/Settings" element={<Setting/>}/>
      </Routes>
    </Router>
  )
}