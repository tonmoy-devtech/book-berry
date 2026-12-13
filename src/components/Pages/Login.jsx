
import { GithubAuthProvider, GoogleAuthProvider, getAuth, sendPasswordResetEmail } from 'firebase/auth';
import { useContext, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { FaGithub, FaGoogle } from 'react-icons/fa6';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import app from '../../../firebase.config';
import { friendlyAuthError, isSilentAuthError } from '../../api/authErrors';
import { AuthContext } from '../Context/AuthProvider';
import AuthShell, { Field, inputClass } from '../Shared/AuthShell';
import loginImg from '../../assets/images/login.jpg';


const Login = () => {
    const { register, handleSubmit,formState: { errors, isSubmitting },getValues } = useForm();
    const {signIn,logInWithGoogle,signInWithGithub,setLoading}=useContext(AuthContext);
    const [loginError,setLoginError]=useState('');
    const location =useLocation();
    const navigate = useNavigate ();

    const from=location.state?.from?.pathname || '/';

    
    const handleLogin=data=>{ 
            setLoginError('');
        return signIn(data.email, data.password)
        .then(result=>{
            console.log(result);
            // The API access token is issued by AuthProvider once Firebase reports the sign-in.
            const user=result.user;
            console.log(user);

            toast.success('Login Successfully!!')
            navigate(from,{replace:true});
            

            
           
        })
        .catch(error=>{
            console.log(error)
            setLoading(false)
            setLoginError(friendlyAuthError(error))
        });

    }

  
        const googleProvider=new GoogleAuthProvider();
        const handleSignInWithGoogle=()=>{
            logInWithGoogle(googleProvider)
            .then((result)=>{
                const user=result.user;
                console.log(user);
            toast.success('Google Login Successfully!!')
            navigate(from,{replace:true});
                
            })
            .catch(error=>{
                console.error(error)
                setLoading(false)
                if (!isSilentAuthError(error)) toast.error(friendlyAuthError(error))
            })
        }

        const githubProvider=new GithubAuthProvider();
        const handleGitHub=()=>{
            signInWithGithub (githubProvider)
            .then(result=>{
                const user=result.user;
            toast.success('GitHub Login Successfully!!')
            navigate(from,{replace:true});
                console.log(user);
            })
            .catch(error=>{
                console.log(error);
                setLoading(false);
                if (!isSilentAuthError(error)) toast.error(friendlyAuthError(error))
            })   
        }

        
       
        const handleResetPassword = () => {
            const email = getValues("email");
            console.log('Email value:', email);
    
            if (!email) {
                toast.error('Enter your email above first, then click "Forgot password?"');
                return;
            } else if (!/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/.test(email)) {
                toast.error('Please enter a valid email address');
                return;
            }
    
            const auth = getAuth(app);
            sendPasswordResetEmail(auth, email)
                .then(() => {
                    toast.success('Password reset email sent. Please check your inbox.')
                })
                .catch(error => {
                    console.log(error);
                    toast.error(friendlyAuthError(error))
                })
        }

    return (
        <AuthShell
            image={loginImg}
            imageAlt="Person signing in on a phone"
            panelTitle="Welcome back, reader!"
            panelText="Pick up right where you left off. Your next favourite book is waiting."
        >
            <h1 className="text-3xl font-bold">Log in</h1>
            <p className="mt-1 opacity-70">Enter your details to access your account.</p>

            <form onSubmit={handleSubmit(handleLogin)} className="mt-8 space-y-5" noValidate>
                <Field label="Email" htmlFor="login-email" error={errors.email?.message}>
                    <input id="login-email" type="email" autoComplete="email" placeholder="you@example.com"
                        {...register("email",{required:"Email Address is required"})} className={inputClass}/>
                </Field>

                <Field
                    label="Password"
                    htmlFor="login-password"
                    error={errors.password?.message}
                    action={<button type="button" onClick={handleResetPassword} className="link link-hover text-sm text-[#00897B]">Forgot password?</button>}
                >
                    <input id="login-password" type="password" autoComplete="current-password" placeholder="Your password"
                        {...register("password",{required:"Password is required",
                        minLength:{value:2,message:'Password must be 6 character or longer'}
                        })} className={inputClass}/>
                </Field>

                {loginError && <div role="alert" className="alert alert-error py-2 text-sm">{loginError}</div>}

                <button type="submit" disabled={isSubmitting} className="btn w-full border-none bg-[#00897B] text-white hover:bg-[#00695C]">
                    {isSubmitting && <span className="loading loading-spinner loading-sm" />}
                    Log in
                </button>
            </form>

            <div className="divider my-6 text-sm opacity-70">or continue with</div>
            <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={handleSignInWithGoogle} className="btn btn-outline"><FaGoogle /> Google</button>
                <button type="button" onClick={handleGitHub} className="btn btn-outline"><FaGithub /> GitHub</button>
            </div>

            <p className="mt-8 text-center text-sm">
                New to Book Berry? <Link to="/signUp" className="link font-semibold text-[#00897B]">Create an account</Link>
            </p>
        </AuthShell>
    );
};

export default Login;