#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "YOWCharacter.generated.h"
UCLASS()
class AYOWCharacter : public ACharacter
{
    GENERATED_BODY()
public:
    AYOWCharacter();
protected:
    virtual void SetupPlayerInputComponent(UInputComponent* PlayerInputComponent) override;
private:
    void MoveForward(float Value);
    void MoveRight(float Value);
    void Turn(float Value);
    void LookUp(float Value);
};
