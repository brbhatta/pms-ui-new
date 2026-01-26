import {Route, Routes} from "react-router-dom";
import PublicRoute from "@app/routes/PublicRoute.tsx";
import Login from "@modules/auth/components/login/Login.tsx";
import Register from "@modules/auth/pages/register/Register.tsx";
import ForgotPassword from "@modules/auth/pages/forgot-password/ForgotPassword.tsx";
import RecoverPassword from "@modules/auth/pages/recover-password/RecoverPassword.tsx";
import PrivateRoute from "@app/routes/PrivateRoute.tsx";
import Main from "@modules/main/Main.tsx";
import Dashboard from "@modules/dashboard/components/Dashboard.tsx";
import Profile from "@modules/user/components/profile/Profile.tsx";
import OrganisationUnitList from "@modules/organisation/components/OrganisationUnit/OrganisationUnitList.tsx";

export const AppRoutes = () => (
    <Routes>
        <Route path="/login" element={<PublicRoute/>}>
            <Route path="/login" element={<Login/>}/>
        </Route>
        <Route path="/register" element={<PublicRoute/>}>
            <Route path="/register" element={<Register/>}/>
        </Route>
        <Route path="/forgot-password" element={<PublicRoute/>}>
            <Route path="/forgot-password" element={<ForgotPassword/>}/>
        </Route>
        <Route path="/recover-password" element={<PublicRoute/>}>
            <Route path="/recover-password" element={<RecoverPassword/>}/>
        </Route>
        <Route path="/" element={<PrivateRoute/>}>
            <Route path="/" element={<Main/>}>

                <Route path="/profile" element={<Profile/>}/>
                <Route path="/" element={<Dashboard/>}/>
                <Route path="/organisation-units" element={<OrganisationUnitList />}/>
                <Route path="/job-assignments" element={<div>Job Assignment</div>}/>
            </Route>
        </Route>
    </Routes>
);
