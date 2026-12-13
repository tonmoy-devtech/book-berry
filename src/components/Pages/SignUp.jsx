
import { useContext, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { setAuthTokenForSingUp } from '../../api/auth';
import { friendlyAuthError } from '../../api/authErrors';
import { AuthContext } from '../Context/AuthProvider';
import AuthShell, { Field, inputClass } from '../Shared/AuthShell';
import signUpImg from '../../assets/images/signUp.jpg';

const SignUp = () => {
    const {register,handleSubmit,formState: { errors, isSubmitting }}=useForm();
    const {createUser,updateUser,setLoading} =useContext(AuthContext);
    const [signUpError,setSignUpError]=useState('')
    const navigate=useNavigate()
    const location=useLocation()
    const from=location.state?.from?.pathname || '/';

    const handleSignup=data=>{
        
        setSignUpError('');
        return createUser(data.email, data.password)
        .then(result =>{
            setLoading(true)
            const user=result.user;
            console.log(user);
            
            
            const userInfo={
                displayName:(data.name),
                photoURL:data.photoURL
            }
            updateUser(userInfo)
            .then(()=>{
                
                saveUser(data.name,data.email,data.photoURL);
            })
            .catch(err=>{
                // The account exists now; save it without the rejected profile data.
                console.log(err)
                toast.error(friendlyAuthError(err))
                saveUser(data.name,data.email,undefined);
            });
           
        })
        .catch(error=>{
            console.log(error)
            setLoading(false)
            setSignUpError(friendlyAuthError(error))
        });   

    }

    const saveUser=(name,email,photoURL)=>{
        const user={name,email,photoURL};
        setAuthTokenForSingUp(user, toast, navigate,from)
        setLoading(false)
        
        }


    

    return (
        <AuthShell
            image={signUpImg}
            imageAlt="Person creating a secure account on a laptop"
            panelTitle="Join the Book Berry community"
            panelText="Create a free account to buy books, track your orders and manage your library."
        >
            <h1 className="text-3xl font-bold">Create an account</h1>
            <p className="mt-1 opacity-70">It only takes a minute.</p>

            <form onSubmit={handleSubmit(handleSignup)} className="mt-8 space-y-4" noValidate>
                <Field label="Full name" htmlFor="signup-name" error={errors.name?.message}>
                    <input id="signup-name" type="text" autoComplete="name" placeholder="Your name"
                        {...register("name",{
                            required:'Name is required'
                        })} className={inputClass}/>
                </Field>

                <Field label="Email" htmlFor="signup-email" error={errors.email?.message}>
                    <input id="signup-email" type="email" autoComplete="email" placeholder="you@example.com"
                        {...register("email",{
                            required:"Email is required"
                        })} className={inputClass}/>
                </Field>

                <Field label="Password" htmlFor="signup-password" error={errors.password?.message}>
                    <input id="signup-password" type="password" autoComplete="new-password" placeholder="Create a password"
                        {...register("password",{
                            required:'Password is required',
                            minLength:{value:6,message: "Password must be 6 character long"},
                            pattern:{value: /(?=.*[A-Z])(?=.*[!@#$&*])(?=.*[0-9])/ , message:'Password must have uppercase number special character'}
                        })} className={inputClass}/>
                    {!errors.password && <p className="mt-1 text-xs opacity-60">At least 6 characters, with an uppercase letter, a number and one of ! @ # $ &amp; *</p>}
                </Field>

                <Field label="Photo URL" htmlFor="signup-photo" error={errors.photoURL?.message}>
                    <input id="signup-photo" type="url" inputMode="url" placeholder="https://example.com/me.jpg"
                        {...register("photoURL",{
                            required:'photoURL is required',
                            maxLength:{value:2048,message:'Photo URL is too long. Use a normal image link.'},
                            pattern:{value:/^https?:\/\/\S+$/i,message:'Enter an image link that starts with http:// or https://'}
                        })} className={inputClass}/>
                </Field>

                {signUpError && <div role="alert" className="alert alert-error py-2 text-sm">{signUpError}</div>}

                <button type="submit" disabled={isSubmitting} className="btn w-full border-none bg-[#00897B] text-white hover:bg-[#00695C]">
                    {isSubmitting && <span className="loading loading-spinner loading-sm" />}
                    Create account
                </button>
            </form>

            <p className="mt-8 text-center text-sm">
                Already have an account? <Link to="/login" className="link font-semibold text-[#00897B]">Log in</Link>
            </p>
        </AuthShell>
    );
};

export default SignUp;