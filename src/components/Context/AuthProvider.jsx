import { createUserWithEmailAndPassword, getAuth, onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile } from 'firebase/auth';
import { createContext, useEffect, useState } from 'react';
import app from '../../../firebase.config';
import { clearAuthToken, getTokenRole, hasFreshAuthToken, setAuthToken } from '../../api/auth';

export const AuthContext=createContext();

 const auth=getAuth(app);

const AuthProvider = ({children}) => {
    const [user,setUser]=useState(null);
    const [loading,setLoading]=useState(true);
    // "admin" | "user" | null — read from the API token, which the server signs.
    const [role,setRole]=useState(null);
    const refreshRole=()=>setRole(getTokenRole(auth.currentUser?.email));
    const createUser=(email,password)=>{
        setLoading(true)
        return createUserWithEmailAndPassword(auth,email,password);
    }

    const signIn=(email,password)=>{
        setLoading(true)
        return signInWithEmailAndPassword(auth,email,password);
    }
    const updateUser=(userInfo)=>{
        return updateProfile(auth.currentUser,userInfo);
    }

    const logInWithGoogle=(GoogleAuthProvider)=>{
        setLoading(true);
        return signInWithPopup(auth,GoogleAuthProvider);
    }
    const signInWithGithub=(GithubAuthProvider)=>{
        setLoading(true);
        return signInWithPopup(auth,GithubAuthProvider);
    }
    useEffect(()=>{
    const unsubscribe =onAuthStateChanged(auth,async currentUser=>{
        setUser(currentUser);
        if (!currentUser) {
            clearAuthToken();
            setRole(null);
        } else if (!hasFreshAuthToken(currentUser.email)) {
            // Every sign-in method (email, Google, GitHub) gets an API access token here.
            try {
                await setAuthToken(currentUser);
            } catch (error) {
                console.error('Could not get API access token:', error);
                clearAuthToken();
            }
        }
        setRole(currentUser ? getTokenRole(currentUser.email) : null);
        setLoading(false);
    })
    return ()=>unsubscribe();
    },[])

    const logOut =()=>{
        setLoading(true)
        clearAuthToken();
        setRole(null);
        return signOut(auth);
    }

  

    const authInfo={
        createUser,
        signIn,
        user,
        logOut,
        updateUser,
        loading,
        logInWithGoogle,
        signInWithGithub,
        setLoading,
        role,
        isAdmin: role === 'admin',
        refreshRole
    }

    return (
        <AuthContext.Provider value={authInfo}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;