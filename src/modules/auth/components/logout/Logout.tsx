import {useAction} from "@framework/state";
import {DoLogout} from "@modules/auth/actions/DoLogout.ts";
import {t} from "i18next";
import {useNavigate} from "react-router-dom";
import {useDispatch} from "react-redux";
import {logout} from "@app/store/reducers/auth.ts";

export const Logout = () => {
    const logoutAction = useAction(DoLogout)
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const logOut = () => {
        logoutAction.execute().then(() => {
            dispatch(logout())
            navigate('/login');
        })
    }

    return (
        <button
            type="button"
            className="btn btn-default btn-flat float-right"
            onClick={logOut}
        >
            {t('login.button.signOut')}
        </button>
    )
}