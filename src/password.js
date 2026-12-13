export function passwordErrors(password) {
  const errors = [];
  if (password.length < 8 || password.length > 14)
    errors.push("Use 8–14 characters.");
  if (!/^[A-Z]/.test(password)) errors.push("Start with an uppercase letter.");
  if (!/[a-z].*[a-z]/.test(password))
    errors.push("Include two lowercase letters.");
  if (!/\d/.test(password)) errors.push("Include a digit.");
  if (!password.includes("_")) errors.push("Include an underscore (_).");
  return errors;
}
