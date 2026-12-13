const PageLoader = () => (
  <div className="d-flex mx-auto py-3 text-center">
    <p className="me-2">Loading...</p>{" "}
    <progress className="progress w-56 mt-6 md:mt-10"></progress>
  </div>
);

export default PageLoader;
