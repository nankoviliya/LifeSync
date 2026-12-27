namespace LifeSync.API.Features.Account.Shared;

public static class AccountResultMessages
{
    public const string UserNotFound = "Unable to find user.";

    public const string InvalidUserId = "Invalid user id.";

    public const string UnableToParseLanguageId = "Unable to parse language id.";

    public const string UserProfileUpdated = "User profile data updated successfully.";

    public const string UserIsNotAuthenticated = "User is not authenticated.";

    public const string LanguageNotFound = "Selected language does not exist.";

    public const string WelcomeAlreadyCompleted = "Welcome onboarding has already been completed.";

    public const string WelcomeCompleted = "Welcome onboarding completed successfully.";
}
