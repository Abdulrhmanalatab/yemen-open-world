#include "YOWCharacter.h"
#include "Camera/CameraComponent.h"
#include "GameFramework/SpringArmComponent.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "Components/InputComponent.h"
AYOWCharacter::AYOWCharacter()
{
    PrimaryActorTick.bCanEverTick = true;
    USpringArmComponent* Arm = CreateDefaultSubobject<USpringArmComponent>(TEXT("CameraBoom"));
    Arm->SetupAttachment(RootComponent); Arm->TargetArmLength = 360.0f; Arm->bUsePawnControlRotation = true;
    UCameraComponent* Camera = CreateDefaultSubobject<UCameraComponent>(TEXT("FollowCamera"));
    Camera->SetupAttachment(Arm, USpringArmComponent::SocketName); Camera->bUsePawnControlRotation = false;
    GetCharacterMovement()->MaxWalkSpeed = 420.0f;
    GetCharacterMovement()->bOrientRotationToMovement = true; bUseControllerRotationYaw = false;
}
void AYOWCharacter::SetupPlayerInputComponent(UInputComponent* P)
{
    Super::SetupPlayerInputComponent(P);
    P->BindAxis("MoveForward",this,&AYOWCharacter::MoveForward);
    P->BindAxis("MoveRight",this,&AYOWCharacter::MoveRight);
    P->BindAxis("Turn",this,&AYOWCharacter::Turn);
    P->BindAxis("LookUp",this,&AYOWCharacter::LookUp);
}
void AYOWCharacter::MoveForward(float V) { if(Controller && V!=0) AddMovementInput(FRotationMatrix(Controller->GetControlRotation()).GetUnitAxis(EAxis::X),V); }
void AYOWCharacter::MoveRight(float V) { if(Controller && V!=0) AddMovementInput(FRotationMatrix(Controller->GetControlRotation()).GetUnitAxis(EAxis::Y),V); }
void AYOWCharacter::Turn(float V) { AddControllerYawInput(V); }
void AYOWCharacter::LookUp(float V) { AddControllerPitchInput(V); }
