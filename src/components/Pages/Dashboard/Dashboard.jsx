import { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaLocationArrow } from "react-icons/fa6";
import { setAuthToken } from "../../../api/auth";
import { apiFetch, getAccessToken } from "../../../api/client";
import { AuthContext } from "../../Context/AuthProvider";
import { alert } from "../../utilities/alert";

const Dashboard = () => {
  const { user, setLoading, updateUser } = useContext(AuthContext);
  const [data, setData] = useState({
    name: user?.displayName,
    photoURL: user?.photoURL,
  });
  const [error, setError] = useState("");
  // This account as saved in MongoDB (userCollection).
  const [saved, setSaved] = useState(null);

  const handleOnChange = (name, value) => {
    setData((data) => ({
      ...data,
      [name]: value,
    }));
  };

  useEffect(() => {
    if (!user?.email) return;
    if (!getAccessToken()) {
      setError("No authorization token found");
      return;
    }
    const controller = new AbortController();
    apiFetch(`/user/${encodeURIComponent(user.email)}`, { signal: controller.signal })
      .then((doc) => {
        setSaved(doc);
        setError("");
      })
      .catch((error) => {
        if (error.name !== "AbortError") setError(error.message);
      });
    return () => controller.abort();
  }, [user?.email]);

  const handleSubmit = () => {
    alert({
      title: "Do you want to save the changes?",
      showDenyButton: true,
      confirmButtonText: "Save",
      denyButtonText: `Don't save`,
    }).then((result) => {
      if (result.isConfirmed) {
        if(!data.name){
          return  toast.error("User Name is required!");
        }else if(!data.photoURL){
          return  toast.error("Photo URL is Required!");
        }else{
          const updateData = { displayName: data.name, photoURL: data.photoURL };
        setLoading(true);

        // Update Firebase user profile
        updateUser(updateData)
          .then(() => {
            // Profile updated successfully
            toast.success("Firebase profile updated successfully!");

            // Now update the backend database (also refreshes the API access token)
            return setAuthToken(user, { name: data.name, photoURL: data.photoURL })
              .then(() => {
                setSaved((doc) => ({ ...doc, name: data.name, photoURL: data.photoURL }));
                alert({ icon: "success", title: "Saved!" });
              })
              .catch((error) => {
                console.error("Error saving profile on the server:", error);
                alert({ icon: "error", title: "Profile saved in Firebase, but the server update failed", text: error.message });
              });
          })
          .catch((error) => {
            console.error("Error updating Firebase profile:", error);
            alert({ icon: "error", title: "Firebase profile update failed" });
            setLoading(false);
          })
          .finally(() => {
            setLoading(false);
          });
        }
        
        
      }
    });
  };

  return (
    <div className="py-6 md:py-10">
      <h2 className="text-xl lg:text-3xl font-semibold text-[#00897B] mb-2 md:mb-5 text-center">
        My Profile
      </h2>
      {error ? (
        <p className="text-red-600">{error}</p>
      ) : (
        <>
          <div className="flex flex-col items-center justify-center gap-8 md:flex-row md:gap-16">
            <div>
              <figure className="py-3">
                <img src={saved?.photoURL || user?.photoURL} alt="" className="w-36 lg:w-80 rounded-md" />
              </figure>
              <h3 className="text-xl font-semibold text-[#00897B] py-2">
                User Name: {saved?.name || user?.displayName}
              </h3>
              <h3 className="text-xl font-semibold text-[#00897B]">
                User Email: {saved?.email || user?.email}
              </h3>
              {saved?.role && (
                <p className="mt-2">
                  Role: <span className="badge border-none bg-[#00897B] text-white">{saved.role}</span>
                </p>
              )}
            </div>

            {/* ================ form part ============== */}
            <div>
              <h3 className="text-lg md:text-2xl text-center mb-2 md:mb-3 text-[#00897B]">
                Edit User Info
              </h3>
              <div>
                <div>
                  {" "}
                  <h5 className="mb-2 text-[#00897B] text-base">User Name *</h5>
                  <label className="sr-only" htmlFor="name">
                    name
                  </label>
                  <input
                    className="w-full rounded-lg bg-base-200 text-base-content border border-base-300 focus:border-[#00897B] focus:outline-none p-3 lg:pr-16 pr-3 text-sm" // Added pr-12 class for padding-right
                    placeholder="Type Your Name"
                    type="text"
                    id="name"
                    value={data.name}
                    required
                    onChange={(e) => {
                      handleOnChange("name", e.target.value);
                    }}
                  />
                </div>

                <div className="mt-2 md:mt-3">
                  <h5 className="mb-2 text-[#00897B] text-base">Photo URL *</h5>
                  <label className="sr-only" htmlFor="photoURL">
                    photoURL
                  </label>
                  <input
                    className="w-full rounded-lg bg-base-200 text-base-content border border-base-300 focus:border-[#00897B] focus:outline-none p-3 lg:pr-16 pr-3 text-sm"
                    placeholder="Input Photo URL"
                    type="text"
                    id="photoURL"
                    required
                    value={data.photoURL}
                    onChange={(e) => {
                      handleOnChange("photoURL", e.target.value);
                    }}
                  />
                </div>
              </div>
              <div className=" flex md:block xs:justify-center xs:items-center xs:mx-auto">
                <button
                  onClick={handleSubmit}
                  value="submit"
                  type="submit"
                  className="rounded-md bg-[#00897B] hover:bg-[#FBCC21E4] px-10 py-4 md:px-20  font-semibold text-base  text-white items-center flex lg:mt-13 mt-8 "
                >
                  Update <FaLocationArrow className=" ml-2" />
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
